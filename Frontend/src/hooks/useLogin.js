import { useState, useCallback } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import userApi from "../api/userApi";

export default function useLogin() {
    const [loading, setLoading] = useState(false);
    const [error, setError]   = useState(null);

    const login = useCallback(async ({ email, password }) => {
        setLoading(true);
        setError(null);
        try {
            const res = await userApi.post("/login", { email, password });
            const { token, userId, expiresIn } = res.data || {};

            await AsyncStorage.setItem("token", token ?? "");
            await AsyncStorage.setItem("user_id", userId != null ? String(userId) : "");

            if (typeof expiresIn === "number") {
                const expiresAt = String(Date.now() + expiresIn);
                await AsyncStorage.setItem("token_expires_at", expiresAt);
            }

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

    return { login };
}
