import { useEffect, useState, useCallback } from "react";
import fileApi from "../api/fileApi";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function useMyFiles(userId) {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchMyFiles = useCallback(async () => {
        if (!userId) {
            const saved = await AsyncStorage.getItem("user_id");
            if (!saved) {
                setFiles([]);
                return;
            }
            userId = saved;
        }

        setLoading(true);
        setError("");
        try {
            const res = await fileApi.get("/list");
            const all = Array.isArray(res.data) ? res.data : [];
            const mine = all.filter((f) => {
                const uid = f?.userId ?? f?.user?.id;
                return String(uid) === String(userId);
            });

            const minimal = mine.map((f, i) => ({
                key: f.id || f.url || String(i),
                name: f.name || "file",
                url: f.url,
                type: f.type || "",
            }));

            setFiles(minimal);
        } catch (e) {
            setError(e?.message || "Greška pri učitavanju fajlova");
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchMyFiles();
    }, [fetchMyFiles]);

    return { files, loading, error, refresh: fetchMyFiles };
}

