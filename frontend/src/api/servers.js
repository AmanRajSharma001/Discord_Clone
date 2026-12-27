import api from "./axios";
import { extractErrorMessage } from "./config";

export async function createServer(serverData) {
    try {
        const response = await api.post("/servers/", serverData);
        return response.data;
    } catch (error) {
        throw new Error(extractErrorMessage(error, "Failed to create server."));
    }
}

export async function getServers() {
    try {
        const response = await api.get("/servers/");
        return response.data;
    } catch (error) {
        throw new Error(extractErrorMessage(error, "Failed to load servers from backend."));
    }
}
