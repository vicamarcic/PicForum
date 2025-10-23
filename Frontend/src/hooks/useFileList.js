import { useState, useCallback } from "react";
import axios from "axios";
import fileApi, { BASE_URL, getAuthToken } from "../api/fileApi";
import AsyncStorage from "@react-native-async-storage/async-storage";

const IMAGE_EXTS = ["jpg","jpeg","png","gif","webp","heic","bmp"];
const VIDEO_EXTS = ["mp4","mov","avi","mkv","webm","m4v"];

const extOf = (name = "") => {
    const dot = name.lastIndexOf(".");
    return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
};
const baseNameOf = (path = "") => {
    const idx = path.lastIndexOf("/");
    return idx >= 0 ? path.slice(idx + 1) : path;
};
const extFromMime = (mime = "") => {
    const m = mime?.toLowerCase?.() || "";
    if (!m) return "";
    if (m === "image/jpeg") return "jpg";
    if (m === "image/png") return "png";
    if (m === "image/webp") return "webp";
    if (m === "image/gif") return "gif";
    if (m === "image/heic") return "heic";
    if (m === "video/mp4") return "mp4";
    if (m === "video/webm") return "webm";
    if (m === "video/quicktime") return "mov";
    return "";
};
const classify = ({ mime, ext }) => {
    if (mime?.startsWith?.("image/")) return "image";
    if (mime?.startsWith?.("video/")) return "video";
    if (IMAGE_EXTS.includes(ext)) return "image";
    if (VIDEO_EXTS.includes(ext)) return "video";
    return "other";
};

const FILE_BASE = (fileApi?.defaults?.baseURL || BASE_URL).replace(/\/$/, "");
const isFileUrl = (u) => typeof u === "string" && u.startsWith(FILE_BASE);

export default function useFileList() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchFiles = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // token za slučaj da neke URL-ove treba potpisati
            let token =
                (fileApi?.defaults?.headers?.common?.Authorization || "").replace(/^Bearer\s+/i, "") || "";
            if (!token) {
                token =
                    (await AsyncStorage.getItem("token")) ||
                    (await AsyncStorage.getItem("@token")) ||
                    (await getAuthToken()) ||
                    "";
            }
            const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined;

            // /file/list radi bez tokena (po tvojoj postavci)
            const res = await fileApi.get("/list");
            const raw = Array.isArray(res.data) ? res.data : [];

            const data = raw.map((item, i) => {
                // NOVI DTO: { name, url, type, size, description, userId, userName? }
                if (item && typeof item === "object" && "url" in item) {
                    const name = item.name || baseNameOf(item.url) || `file_${i}`;
                    const mime = item.type || "";
                    let ext = extOf(name);
                    if (!ext && mime) ext = extFromMime(mime);
                    const kind = classify({ mime, ext });

                    // user objekt (podržava i buduće proširenje sa username-om)
                    const user =
                        typeof item.user === "object" && item.user
                            ? item.user
                            : (item.userId != null || item.userName != null || item.username != null)
                                ? { id: item.userId ?? null, name: item.userName ?? item.username ?? null }
                                : null;

                    // za /file/** ne šaljemo Authorization header
                    const source = isFileUrl(item.url)
                        ? { uri: item.url }
                        : authHeaders
                            ? { uri: item.url, headers: authHeaders }
                            : { uri: item.url };

                    return {
                        key: `${item.url || name}::${i}`,
                        name,
                        url: item.url,
                        source,
                        ext,
                        kind,
                        size: item.size ?? null,
                        type: mime || null,
                        description: (item.description ?? "").trim() || null,
                        user, // << NOVO { id, name? }
                    };
                }

                // Legacy: niz stringova (relativne putanje)
                const relPath = String(item ?? "");
                const name = baseNameOf(relPath);
                const ext = extOf(name);
                const kind = classify({ ext });
                const legacyUrl = `${FILE_BASE}/raw?name=${encodeURIComponent(relPath)}`;

                const source = { uri: legacyUrl };

                return {
                    key: `${relPath}::${i}`,
                    name,
                    url: legacyUrl,
                    source,
                    ext,
                    kind,
                    size: null,
                    type: null,
                    description: null,
                    user: null,
                };
            });

            setFiles(data);
            return data;
        } catch (err) {
            if (axios.isAxiosError(err)) {
                console.log("[useFileList:ERROR]", err.response?.status, err.response?.data);
                setError(err.response?.data?.message || err.response?.data?.error || err.message);
            } else {
                console.log("[useFileList:ERROR]", err);
                setError("Unexpected error");
            }
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { files, loading, error, fetchFiles };
}
