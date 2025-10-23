import { useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import userApi from "../api/userApi";

export default function useLogout() {
    const logout = useCallback(async () => {
        await AsyncStorage.multiRemove(["token", "user_id", "token_expires_at"]);
        if (userApi?.defaults?.headers?.common) {
            delete userApi.defaults.headers.common.Authorization;
        }
    }, []);

    return { logout };
}
