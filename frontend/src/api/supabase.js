import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

export const supabase =
    supabaseUrl && supabaseKey
        ? createClient(supabaseUrl, supabaseKey)
        : null;

const MAX_ICON_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function uploadServerIcon(file) {
    if (!supabase) {
        throw new Error(
            "Image upload is not configured (missing VITE_SUPABASE_URL or VITE_SUPABASE_KEY in frontend/.env)."
        );
    }

    if (!file.type?.startsWith("image/")) {
        throw new Error("Please select a valid image file for the server icon.");
    }

    if (file.size > MAX_ICON_SIZE_BYTES) {
        throw new Error("Server icon must be 5MB or smaller.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileName = `${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
        .from("Dc clone")
        .upload(`server-icons/${fileName}`, file);

    if (error) {
        throw new Error(error.message || "Failed to upload server icon.");
    }

    const { data } = supabase.storage
        .from("Dc clone")
        .getPublicUrl(`server-icons/${fileName}`);

    return data.publicUrl;
}
