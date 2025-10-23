import { useState, useCallback } from "react";
import axios from "axios";
import userApi from "../api/userApi";

export default function useChangePassword() {
    const [loading, setLoading] = useState(false);
    const [error, setError]   = useState(null);

    const changePassword = useCallback(async ({ email, newPassword }) => {
        setLoading(true);
        setError(null);
        try {
            const res = await userApi.post("/change-password", { email, newPassword });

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

    return { changePassword };
}
