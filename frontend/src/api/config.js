export const EXPECTED_SERVICE_NAME = "discord-clone-backend";

// In development, always route through the Vite proxy (/api) so frontend code
// never hardcodes backend ports or talks directly to unrelated services.
// In production, set VITE_API_BASE_URL to the deployed API origin.
const rawProdBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = import.meta.env.DEV
    ? "/api"
    : (rawProdBaseUrl ? rawProdBaseUrl.replace(/\/+$/, "") : "");

export function extractErrorMessage(error, fallbackMessage = "Something went wrong. Please try again.") {
    const responseData = error?.response?.data;

    if (typeof responseData === "string" && responseData.trim()) {
        // Avoid exposing HTML error pages or tracebacks in UI
        if (responseData.trim().startsWith("<")) {
            return fallbackMessage;
        }
        return responseData.trim();
    }

    if (responseData && typeof responseData === "object") {
        if (typeof responseData.detail === "string" && responseData.detail.trim()) {
            return responseData.detail.trim();
        }
        if (Array.isArray(responseData.detail) && responseData.detail.length > 0) {
            const first = responseData.detail[0];
            if (typeof first?.msg === "string") {
                return first.msg;
            }
        }
        if (typeof responseData.message === "string" && responseData.message.trim()) {
            return responseData.message.trim();
        }
    }

    if (error?.code === "ECONNABORTED") {
        return "The request timed out. Please try again.";
    }

    if (error?.message === "Network Error") {
        return "Cannot reach the Discord Clone backend. Make sure the backend launcher is running.";
    }

    if (typeof error?.message === "string" && error.message.trim()) {
        return error.message.trim();
    }

    return fallbackMessage;
}

/**
 * Placeholder helper for future WebSocket integration.
 * Keeps WS URL derivation centralized alongside REST API config.
 */
export function buildWebSocketUrl(path = "/ws") {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    if (import.meta.env.DEV) {
        const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        return `${wsProtocol}//${window.location.host}/api${normalizedPath}`;
    }
    if (API_BASE_URL) {
        return API_BASE_URL.replace(/^http/, "ws") + normalizedPath;
    }
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${wsProtocol}//${window.location.host}${normalizedPath}`;
}
