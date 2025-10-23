import axios from "axios";

const BASE_URL = "http://192.168.0.17:8080/user";

const userApi = axios.create({
    baseURL: `${BASE_URL}`,
    timeout: 10000,
    headers: { "Content-Type": "application/json" },
});

export default userApi;