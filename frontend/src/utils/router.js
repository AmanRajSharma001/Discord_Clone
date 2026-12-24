import { useCallback, useEffect, useState } from "react";

export function matchRoute(pathname) {
  const normalized = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";

  if (normalized === "/") {
    return { name: "landing", params: {} };
  }
  if (normalized === "/login") {
    return { name: "login", params: {} };
  }
  if (normalized === "/register") {
    return { name: "register", params: {} };
  }
  if (normalized === "/forgot-password") {
    return { name: "forgot-password", params: {} };
  }
  if (normalized === "/reset-password") {
    return { name: "reset-password", params: {} };
  }
  if (normalized === "/verify-email") {
    return { name: "verify-email", params: {} };
  }
  if (normalized === "/channels/@me" || normalized === "/channels") {
    return { name: "app-home", params: {} };
  }

  const serverChannelMatch = normalized.match(/^\/channels\/([^/]+)\/([^/]+)$/);
  if (serverChannelMatch) {
    return {
      name: "app-channel",
      params: {
        serverId: decodeURIComponent(serverChannelMatch[1]),
        channelId: decodeURIComponent(serverChannelMatch[2]),
      },
    };
  }

  const serverOnlyMatch = normalized.match(/^\/channels\/([^/]+)$/);
  if (serverOnlyMatch && serverOnlyMatch[1] !== "@me") {
    return {
      name: "app-channel",
      params: {
        serverId: decodeURIComponent(serverOnlyMatch[1]),
        channelId: "",
      },
    };
  }

  return { name: "landing", params: {} };
}

export function useRouter() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof window === "undefined") return;
    const { replace = false } = options;
    if (window.location.pathname + window.location.search === to) return;
    if (replace) {
      window.history.replaceState({}, "", to);
    } else {
      window.history.pushState({}, "", to);
    }
    setPathname(window.location.pathname);
  }, []);

  return {
    pathname,
    route: matchRoute(pathname),
    navigate,
  };
}
