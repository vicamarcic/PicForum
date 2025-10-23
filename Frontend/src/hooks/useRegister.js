import { useState, useCallback } from "react";
import axios from "axios";
import userApi from "../api/userApi";

export default function useRegister(){
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const register = useCallback(async ({email,password,name,username}) => {
        setLoading(true);
        setError(null);
        try{
            const res = await userApi.post("/register", {email,password,name,username});
            return res.data;
        }catch (err) {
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
        }finally {
            setLoading(false);
        }
    },[]);

    return { register };

}