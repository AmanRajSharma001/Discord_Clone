import axios from "axios";
import { API_BASE_URL, EXPECTED_SERVICE_NAME } from "./config";

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

/**
 * Verify that the configured API endpoint is actually the Discord Clone backend
 * and check database connectivity before sending application requests.
 */
export async function verifyBackendIdentity() {
    try {
        const response = await api.get("/health", {
            timeout: 5000,
            validateStatus: (status) => status === 200 || status === 503,
        });
        const data = response?.data;
        const headerService = response?.headers?.["x-service"];

        const isDiscordBackend =
            data &&
            typeof data === "object" &&
            (data.service === EXPECTED_SERVICE_NAME || headerService === EXPECTED_SERVICE_NAME);

        if (!isDiscordBackend) {
            return {
                ok: false,
                identityVerified: false,
                database: "unknown",
                message:
                    "Another service responded instead of the Discord Clone backend. Stop the wrong proxy target and restart via ./start_dev.sh.",
            };
        }

        const dbConnected = data.database === "connected";
        return {
            ok: dbConnected,
            identityVerified: true,
            database: data.database || "unknown",
            message: dbConnected
                ? "Connected"
                : "Discord Clone backend is running, but PostgreSQL is disconnected.",
        };
    } catch (error) {
        const status = error?.response?.status;
        if (status === 404) {
            return {
                ok: false,
                identityVerified: false,
                database: "unknown",
                message:
                    "The server on the backend port does not expose /health (it may be an older process or a different app). Restart via ./start_dev.sh.",
            };
        }
        return {
            ok: false,
            identityVerified: false,
            database: "unknown",
            message:
                "Discord Clone backend is unreachable. Start the app using ./start_dev.sh.",
        };
    }
}

export default api;
