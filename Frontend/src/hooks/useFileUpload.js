import { useState, useCallback } from "react";
import fileApi, { getAuthToken } from "../api/fileApi";

export default function useFileUpload() {
    const [uploading, setUploading] = useState(false);

    const upload = useCallback(async (fileAsset, description = "") => {
        setUploading(true);
        try {
            if (!fileAsset?.uri) throw new Error("Please choose file to upload.");

            const form = new FormData();
            form.append("file", {
                uri: fileAsset.uri,
                name: fileAsset.name || fileAsset.fileName || `upload_${Date.now()}`,
                type: fileAsset.mimeType || fileAsset.type || "application/octet-stream",
            });
            if (description) form.append("description", description);

            const token = await getAuthToken();

            const { data } = await fileApi.post("/upload", form, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
            });

            return data;
        } finally {
            setUploading(false);
        }
    }, []);

    return { upload, uploading };
}
