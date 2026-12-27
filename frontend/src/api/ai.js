import api from "./axios";
import { extractErrorMessage } from "./config";

export async function sendAIChat({ messages, model }) {
    try {
        const response = await api.post(
            "/ai/chat",
            {
                messages,
                ...(model ? { model } : {}),
            },
            { timeout: 35000 }
        );
        return response.data;
    } catch (error) {
        throw new Error(
            extractErrorMessage(error, "Unable to get a response from the AI character.")
        );
    }
}

export async function getAIStatus() {
    try {
        const response = await api.get("/ai/status", { timeout: 5000 });
        return response.data;
    } catch (error) {
        throw new Error(extractErrorMessage(error, "Unable to check AI service status."));
    }
}
