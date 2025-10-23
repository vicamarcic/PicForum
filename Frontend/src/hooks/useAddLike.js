import axios from 'axios';
import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import likeApi from '../api/likeApi';

export default function useAddLike() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const addLike = useCallback(async ({ fileId }) => {
        setLoading(true);
        setError(null);

        try {
            const [token, userId] = await Promise.all([
                AsyncStorage.getItem('token'),
                AsyncStorage.getItem('userId'),
            ]);
            if (!token) throw new Error('No auth token');

            const res = await likeApi.post(
                '/add',
                null,
                {
                    params: { userId, fileId: String(fileId) },
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            return res.data;
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ??
                    err.response?.data?.error ??
                    err.message
                );
            } else {
                setError(err.message || 'Unexpected error');
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { addLike };
}
