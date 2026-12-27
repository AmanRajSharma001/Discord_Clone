#!/usr/bin/env python3
"""Unified development launcher with automatic port management for Discord Clone.

Features:
- Prefers backend port 8000 (configurable), automatically falls back within range if occupied.
- Prefers frontend port 5173 (configurable), automatically falls back within range if occupied.
- Supports manual port overrides via CLI flags or environment variables.
- Never terminates or modifies unrelated processes or services.
- Verifies Discord Clone backend identity (/health) and PostgreSQL connectivity.
- Propagates the selected backend URL to Vite dev proxy via environment & .dev-runtime.json.
- On shutdown (SIGINT/SIGTERM), stops ONLY the child process groups started by this launcher.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"
RUNTIME_FILE = ROOT_DIR / ".dev-runtime.json"

EXPECTED_SERVICE = "discord-clone-backend"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Launch Discord Clone backend and frontend with automatic port selection."
    )
    parser.add_argument(
        "--backend-port",
        type=int,
        default=int(os.getenv("DISCORD_BACKEND_PORT")) if os.getenv("DISCORD_BACKEND_PORT") else None,
        help="Explicit backend port override (fails clearly if already occupied).",
    )
    parser.add_argument(
        "--frontend-port",
        type=int,
        default=int(os.getenv("DISCORD_FRONTEND_PORT")) if os.getenv("DISCORD_FRONTEND_PORT") else None,
        help="Explicit frontend port override (fails clearly if already occupied).",
    )
    parser.add_argument(
        "--backend-preferred-port",
        type=int,
        default=int(os.getenv("DISCORD_BACKEND_PREFERRED_PORT", "8000")),
        help="Preferred backend port (default: 8000).",
    )
    parser.add_argument(
        "--backend-range-end",
        type=int,
        default=int(os.getenv("DISCORD_BACKEND_RANGE_END", "8050")),
        help="End of backend fallback port range (default: 8050).",
    )
    parser.add_argument(
        "--frontend-preferred-port",
        type=int,
        default=int(os.getenv("DISCORD_FRONTEND_PREFERRED_PORT", "5173")),
        help="Preferred frontend port (default: 5173).",
    )
    parser.add_argument(
        "--frontend-range-end",
        type=int,
        default=int(os.getenv("DISCORD_FRONTEND_RANGE_END", "5200")),
        help="End of frontend fallback port range (default: 5200).",
    )
    parser.add_argument(
        "--backend-only",
        action="store_true",
        help="Start only the FastAPI backend.",
    )
    parser.add_argument(
        "--frontend-only",
        action="store_true",
        help="Start only the Vite frontend (auto-detects running Discord Clone backend if present).",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Inspect port availability and backend status without starting processes.",
    )
    return parser.parse_args()


def is_port_in_use(port: int) -> bool:
    """Check whether any service is listening on IPv4 or IPv6 loopback for this port."""
    for family, host in ((socket.AF_INET, "127.0.0.1"), (socket.AF_INET6, "::1")):
        # 1. Check active listener via connect attempt
        try:
            with socket.socket(family, socket.SOCK_STREAM) as sock:
                sock.settimeout(0.25)
                if sock.connect_ex((host, port)) == 0:
                    return True
        except OSError:
            pass

        # 2. Check bindability (catches listeners bound on wildcard or TIME_WAIT conflicts)
        try:
            with socket.socket(family, socket.SOCK_STREAM) as sock:
                sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 0)
                sock.bind((host, port))
        except OSError:
            return True

    return False


def choose_port(
    label: str,
    preferred: int,
    range_end: int,
    explicit_override: int | None,
) -> int:
    if explicit_override is not None:
        if not (1 <= explicit_override <= 65535):
            raise RuntimeError(f"Invalid {label} port override: {explicit_override}")
        if is_port_in_use(explicit_override):
            raise RuntimeError(
                f"Requested {label} port {explicit_override} is already occupied. "
                f"Refusing to terminate the existing process. Choose another port or omit the override."
            )
        return explicit_override

    for port in range(preferred, range_end + 1):
        if not is_port_in_use(port):
            return port

    raise RuntimeError(
        f"No available {label} port found in range {preferred}-{range_end}."
    )


def find_backend_python() -> str:
    candidates = [
        BACKEND_DIR / "venv" / "bin" / "python",
        ROOT_DIR / "venv" / "bin" / "python",
    ]
    for path in candidates:
        if path.exists() and os.access(path, os.X_OK):
            return str(path)
    return sys.executable


def find_npm() -> str:
    npm_path = shutil.which("npm")
    if not npm_path:
        raise RuntimeError("npm was not found on PATH. Install Node.js to start the frontend.")
    return npm_path


def probe_discord_backend(port: int, timeout: float = 1.5) -> dict | None:
    """Safely check whether a port hosts the verified Discord Clone backend."""
    url = f"http://127.0.0.1:{port}/health"
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if isinstance(data, dict) and data.get("service") == EXPECTED_SERVICE:
                return data
    except urllib.error.HTTPError as exc:
        # /health returns 503 when DB is disconnected, still a valid Discord Clone backend!
        try:
            data = json.loads(exc.read().decode("utf-8"))
            if isinstance(data, dict) and data.get("service") == EXPECTED_SERVICE:
                return data
        except Exception:
            pass
    except Exception:
        pass
    return None


def discover_running_backend(preferred: int, range_end: int) -> tuple[int, dict] | None:
    for port in range(preferred, range_end + 1):
        if is_port_in_use(port):
            info = probe_discord_backend(port)
            if info is not None:
                return port, info
    return None


def wait_for_backend(port: int, process: subprocess.Popen, timeout_seconds: float = 20.0) -> dict | None:
    deadline = time.time() + timeout_seconds
    while time.time() < deadline:
        if process.poll() is not None:
            return None
        info = probe_discord_backend(port, timeout=1.0)
        if info is not None:
            return info
        time.sleep(0.35)
    return None


def wait_for_port_open(port: int, process: subprocess.Popen, timeout_seconds: float = 20.0) -> bool:
    deadline = time.time() + timeout_seconds
    while time.time() < deadline:
        if process.poll() is not None:
            return False
        for family, host in ((socket.AF_INET, "127.0.0.1"), (socket.AF_INET6, "::1")):
            try:
                with socket.socket(family, socket.SOCK_STREAM) as sock:
                    sock.settimeout(0.3)
                    if sock.connect_ex((host, port)) == 0:
                        return True
            except OSError:
                pass
        time.sleep(0.25)
    return False


def write_runtime_file(data: dict) -> None:
    try:
        RUNTIME_FILE.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    except OSError as exc:
        print(f"[launcher] Warning: could not write {RUNTIME_FILE.name}: {exc}")


def remove_runtime_file() -> None:
    try:
        if RUNTIME_FILE.exists():
            RUNTIME_FILE.unlink()
    except OSError:
        pass


def terminate_owned_process(name: str, proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    print(f"[launcher] Stopping {name} (pid {proc.pid})...")
    try:
        os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
    except ProcessLookupError:
        return
    except OSError:
        proc.terminate()

    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        print(f"[launcher] Force-stopping {name} (pid {proc.pid})...")
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except OSError:
            proc.kill()
        proc.wait(timeout=3)


def print_status_banner(
    frontend_port: int | None,
    backend_port: int | None,
    backend_status: str,
    db_status: str,
    notes: list[str],
) -> None:
    print()
    print("=" * 60)
    print("  Discord Clone — Development Environment")
    print("=" * 60)
    if frontend_port is not None:
        print(f"  Frontend Port   : {frontend_port}")
        print(f"  Frontend URL    : http://localhost:{frontend_port}")
    if backend_port is not None:
        print(f"  Backend Port    : {backend_port}")
        print(f"  Backend URL     : http://127.0.0.1:{backend_port}")
        print(f"  Swagger Docs    : http://127.0.0.1:{backend_port}/docs")
    print(f"  Backend Status  : {backend_status}")
    print(f"  Database Status : {db_status}")
    for note in notes:
        print(f"  Note            : {note}")
    print("=" * 60)
    print("  Press Ctrl+C to stop only the processes started here.")
    print()


def main() -> int:
    args = parse_args()
    if args.backend_only and args.frontend_only:
        print("[launcher] Error: cannot use --backend-only and --frontend-only together.", file=sys.stderr)
        return 1

    if args.check:
        print("Discord Clone — Port & Service Check")
        print("-" * 40)
        for p in [args.backend_preferred_port, args.backend_preferred_port + 1]:
            in_use = is_port_in_use(p)
            if in_use:
                info = probe_discord_backend(p)
                if info:
                    print(f"Port {p}: Discord Clone backend (db={info.get('database')})")
                else:
                    print(f"Port {p}: OCCUPIED by another service (will be skipped)")
            else:
                print(f"Port {p}: AVAILABLE")
        next_b = choose_port("backend", args.backend_preferred_port, args.backend_range_end, args.backend_port)
        next_f = choose_port("frontend", args.frontend_preferred_port, args.frontend_range_end, args.frontend_port)
        print(f"Next backend port : {next_b}")
        print(f"Next frontend port: {next_f}")
        return 0

    owned_processes: list[tuple[str, subprocess.Popen]] = []
    shutting_down = False
    wrote_runtime = False

    def handle_signal(signum, _frame):
        nonlocal shutting_down
        if shutting_down:
            return
        shutting_down = True
        print("\n[launcher] Shutting down owned processes...")
        for name, proc in reversed(owned_processes):
            terminate_owned_process(name, proc)
        if wrote_runtime:
            remove_runtime_file()
        sys.exit(0)

    signal.signal(signal.SIGINT, handle_signal)
    signal.signal(signal.SIGTERM, handle_signal)

    notes: list[str] = []
    backend_port: int | None = None
    frontend_port: int | None = None
    backend_status = "not started"
    db_status = "unknown"

    try:
        # 1. Start or locate backend
        if not args.frontend_only:
            backend_port = choose_port(
                "backend",
                args.backend_preferred_port,
                args.backend_range_end,
                args.backend_port,
            )
            if args.backend_port is None and backend_port != args.backend_preferred_port:
                notes.append(
                    f"Preferred backend port {args.backend_preferred_port} was occupied; "
                    f"selected available port {backend_port}."
                )

            backend_python = find_backend_python()
            backend_env = os.environ.copy()
            backend_env["BACKEND_HOST"] = "127.0.0.1"
            backend_env["BACKEND_PORT"] = str(backend_port)
            backend_env["ENVIRONMENT"] = backend_env.get("ENVIRONMENT", "development")

            print(f"[launcher] Starting FastAPI backend on 127.0.0.1:{backend_port}...")
            backend_proc = subprocess.Popen(
                [
                    backend_python,
                    "-m",
                    "uvicorn",
                    "app.main:app",
                    "--host",
                    "127.0.0.1",
                    "--port",
                    str(backend_port),
                    "--reload",
                ],
                cwd=str(BACKEND_DIR),
                env=backend_env,
                start_new_session=True,
            )
            owned_processes.append(("backend", backend_proc))

            health = wait_for_backend(backend_port, backend_proc)
            if health is None:
                backend_status = "FAILED (did not pass identity/readiness check)"
                db_status = "unverified"
                raise RuntimeError(
                    f"Backend on port {backend_port} did not pass the /health identity check."
                )

            backend_status = f"READY (verified: {health.get('service')})"
            db_status = str(health.get("database", "unknown")).upper()
        else:
            if args.backend_port is not None:
                info = probe_discord_backend(args.backend_port)
                if info is None:
                    raise RuntimeError(
                        f"No verified Discord Clone backend responded on port {args.backend_port}."
                    )
                backend_port = args.backend_port
                backend_status = f"EXTERNAL (verified: {info.get('service')})"
                db_status = str(info.get("database", "unknown")).upper()
            else:
                found = discover_running_backend(args.backend_preferred_port, args.backend_range_end)
                if found:
                    backend_port, info = found
                    backend_status = f"EXTERNAL (verified: {info.get('service')})"
                    db_status = str(info.get("database", "unknown")).upper()
                else:
                    notes.append("No running Discord Clone backend detected yet; proxy defaults to port 8000.")

        backend_url = f"http://127.0.0.1:{backend_port}" if backend_port is not None else None

        # 2. Start frontend
        if not args.backend_only:
            frontend_port = choose_port(
                "frontend",
                args.frontend_preferred_port,
                args.frontend_range_end,
                args.frontend_port,
            )
            if args.frontend_port is None and frontend_port != args.frontend_preferred_port:
                notes.append(
                    f"Preferred frontend port {args.frontend_preferred_port} was occupied; "
                    f"selected available port {frontend_port}."
                )

            npm_bin = find_npm()
            frontend_env = os.environ.copy()
            frontend_env["VITE_FRONTEND_PORT"] = str(frontend_port)
            if backend_url:
                frontend_env["VITE_BACKEND_URL"] = backend_url

            write_runtime_file(
                {
                    "service": EXPECTED_SERVICE,
                    "backendPort": backend_port,
                    "backendUrl": backend_url,
                    "frontendPort": frontend_port,
                    "frontendUrl": f"http://localhost:{frontend_port}",
                    "startedByLauncher": True,
                    "launcherPid": os.getpid(),
                }
            )
            wrote_runtime = True

            print(f"[launcher] Starting Vite frontend on localhost:{frontend_port}...")
            frontend_proc = subprocess.Popen(
                [
                    npm_bin,
                    "run",
                    "dev",
                    "--",
                    "--port",
                    str(frontend_port),
                    "--strictPort",
                ],
                cwd=str(FRONTEND_DIR),
                env=frontend_env,
                start_new_session=True,
            )
            owned_processes.append(("frontend", frontend_proc))

            if not wait_for_port_open(frontend_port, frontend_proc):
                raise RuntimeError(f"Frontend did not start listening on port {frontend_port}.")
        else:
            write_runtime_file(
                {
                    "service": EXPECTED_SERVICE,
                    "backendPort": backend_port,
                    "backendUrl": backend_url,
                    "startedByLauncher": True,
                    "launcherPid": os.getpid(),
                }
            )
            wrote_runtime = True

        print_status_banner(frontend_port, backend_port, backend_status, db_status, notes)

        # Monitor owned processes until Ctrl+C or unexpected exit
        while True:
            for name, proc in owned_processes:
                code = proc.poll()
                if code is not None:
                    print(f"[launcher] {name} exited with code {code}. Stopping remaining owned processes...")
                    return code
            time.sleep(0.5)

    except RuntimeError as exc:
        print(f"[launcher] Error: {exc}", file=sys.stderr)
        return 1
    finally:
        if not shutting_down:
            for name, proc in reversed(owned_processes):
                terminate_owned_process(name, proc)
            if wrote_runtime:
                remove_runtime_file()


if __name__ == "__main__":
    raise SystemExit(main())
