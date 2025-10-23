import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const BASE_URL = "http://192.168.0.17:8080/file";

const fileApi = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
});

export default fileApi;

export async function getAuthToken() {
    try {
        const fromDefaults =
            fileApi?.defaults?.headers?.common?.Authorization?.replace(/^Bearer\s+/i, "") || "";
        if (fromDefaults) return fromDefaults;

        const t1 = await AsyncStorage.getItem("token");
        if (t1) return t1;

        const t2 = await AsyncStorage.getItem("@token");
        if (t2) return t2;

        return "";
    } catch {
        return "";
    }
}
