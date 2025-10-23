import { useState, useCallback } from "react";
import axios from "axios";
import userApi from "../api/userApi";

export default function useUserData() {
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState(null);

    const getUser = useCallback(async (id) => {
        if (id == null) {
            setError("User id is required");
            return null;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await userApi.get(`/${id}`);
            return res.data;
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    err.message
                );
            } else {
                setError("Unexpected error");
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { getUser, loading, error };
}
