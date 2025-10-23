import { useCallback } from "react";
import fileApi, { getAuthToken } from "../api/fileApi";

export default function useDeleteFile() {
    const deleteFile = useCallback(async (id) => {
        try {
            const token = await getAuthToken();
            await fileApi.delete(`/delete/${encodeURIComponent(id)}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
            return true;
        } catch {
            return false;
        }
    }, []);

    return { deleteFile };
}