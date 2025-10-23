import { useEffect, useState } from "react";
import likeApi from "../api/likeApi";
import { getAuthToken } from "../api/fileApi";

export default function useLikeStatus(fileId) {
    const [liked, setLiked] = useState(false);

    useEffect(() => {
        if (!fileId) return;
        (async () => {
            try {
                const token = await getAuthToken();
                const { data } = await likeApi.get(`/${fileId}/liked`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
                setLiked(Boolean(data?.liked));
            } catch {
            }
        })();
    }, [fileId]);

    return { liked, setLiked };
}