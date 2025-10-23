import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator, TextInput } from "react-native";
import { Image } from "expo-image";
import { VideoView, useVideoPlayer } from "expo-video";
import useUserData from "../hooks/useUserData";
import useAddLike from "../hooks/useAddLike";
import useRemoveLike from "../hooks/useRemoveLike";
import useLikeStatus from "../hooks/useLikeStatus";
import { FontAwesome } from "@expo/vector-icons";
import Dialog from "./Dialog";

const MEDIA_HEIGHT = 320;

export default function FileCard({ file, onPress, fileId, style,canDelete = false, onDelete}) {
    const [loadingImg, setLoadingImg] = useState(true);
    const [videoError, setVideoError] = useState(null);

    const url = file?.url || null;
    const src = file?.source || (url ? { uri: url } : null);
    const kind = file?.kind || "other";
    const desc = file?.description?.trim?.() ? file.description.trim() : "";

    const userId = file?.user?.id ?? file?.userId ?? null;
    const [username, setUsername] = useState(userId != null ? `User #${userId}` : "Unknown");

    const { getUser } = useUserData();
    const { addLike } = useAddLike();
    const { removeLike } = useRemoveLike();

    const { liked, setLiked } = useLikeStatus(fileId);

    const [commentOpen, setCommentOpen] = useState(false);
    const [commentText, setCommentText] = useState("");

    useEffect(() => {
        let mounted = true;

        if (userId != null) {
            getUser(userId)
                .then((u) => {
                    if (!mounted) return;
                    const name = u?.username || u?.name || `User #${userId}`;
                    setUsername(name);
                })
                .catch(() => {
                    if (!mounted) return;
                    setUsername(`User #${userId}`);
                });
        } else {
            setUsername("Nepoznat");
        }

        return () => {
            mounted = false;
        };
    }, [userId, getUser]);

    const isImage = kind === "image";
    const isVideo = kind === "video";

    const imageSource = useMemo(() => (isImage && src ? src : null), [isImage, src]);
    const videoSource = useMemo(() => (isVideo && src ? src : null), [isVideo, src]);

    const player = useVideoPlayer(videoSource, (p) => {
        if (!videoSource) return;
        p.loop = false;
    });

    const toggleLike = async () => {
        try {
            if (!fileId || typeof fileId !== "string") {
                console.warn("[toggleLike] No valid fileId", { fileId, file });
                return;
            }
            const next = !liked;
            setLiked(next);

            if (next) {
                await addLike({ fileId });
            } else {
                await removeLike({ fileId });
            }
        } catch (e) {
            setLiked((prev) => !prev); // rollback
        }
    };

    const openComment = () => setCommentOpen(true);
    const closeComment = () => {
        setCommentText("");
        setCommentOpen(false);
    };
    const submitComment = async () => {
        // TODO: pozovi svoj addComment hook/API ovde
        // npr: await addComment({ fileId, text: commentText })
        console.log("submit comment =>", { fileId, commentText });
        closeComment();
    };

    const Content = (
        <>
            <View style={styles.mediaWrap}>
                {!url ? (
                    <View style={[styles.media, styles.filePlaceholder]}>
                        <Text style={styles.fileIcon}>📁</Text>
                    </View>
                ) : isImage ? (
                    <>
                        <Image
                            source={imageSource}
                            style={styles.media}
                            contentFit="cover"
                            onLoadStart={() => setLoadingImg(true)}
                            onLoadEnd={() => setLoadingImg(false)}
                            onError={(e) => {
                                setLoadingImg(false);
                                console.log("[Image ERROR]", url, e?.error || e);
                            }}
                            transition={180}
                        />
                        {loadingImg && (
                            <View style={styles.loadingOverlay}>
                                <ActivityIndicator />
                            </View>
                        )}
                    </>
                ) : isVideo ? (
                    <>
                        <VideoView
                            style={[styles.media, styles.video]}
                            player={player}
                            fullscreenOptions={{}}
                            allowsPictureInPicture
                            nativeControls
                            contentFit="cover"
                            onError={(e) => {
                                const msg = e?.nativeEvent ? JSON.stringify(e.nativeEvent) : String(e);
                                setVideoError(msg);
                                console.log("[Video ERROR]", msg);
                            }}
                        />
                        {videoError ? (
                            <View style={styles.errorBar}>
                                <Text numberOfLines={2} style={styles.errorText}>
                                    Video error — tap ↻ to retry
                                </Text>
                            </View>
                        ) : null}
                    </>
                ) : (
                    <View style={[styles.media, styles.filePlaceholder]}>
                        <Text style={styles.fileIcon}>📄</Text>
                    </View>
                )}
            </View>

            {username || desc ? (
                <View style={styles.metaRow}>
                    <Text numberOfLines={2} ellipsizeMode="tail" style={styles.userLine}>
                        <Text style={styles.username}>{username || "Unknown"}</Text>
                        {desc ? <Text>{`: ${desc}`}</Text> : null}
                    </Text>
                    {/* Like */}
                    <Pressable
                        onPress={toggleLike}
                        style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}
                        hitSlop={10}
                    >
                        <FontAwesome name={liked ? "heart" : "heart-o"} size={20} color={liked ? "#ef4444" : "#6b7280"} />
                    </Pressable>

                    <Pressable
                        onPress={openComment}
                        style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}
                        hitSlop={10}
                    >
                        <FontAwesome name="comment-o" size={20} color="#6b7280" />
                    </Pressable>
                    {canDelete && !!fileId && (
                        <Pressable
                            onPress={() => onDelete?.(String(fileId).trim())}
                            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Delete file"
                        >
                            <FontAwesome name="trash-o" size={20} color="#6b7280" />
                        </Pressable>
                    )}
                </View>
            ) : null}
        </>
    );

    const Card = (
        <View style={[styles.card, style]}>
            {Content}
            <Dialog visible={commentOpen} dismiss={closeComment} transparent>
                <View style={styles.dlgHeader}>
                    <Text style={styles.dlgTitle}>Dodaj komentar</Text>
                </View>

                <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder="Napiši komentar…"
                    multiline
                    style={styles.dlgInput}
                />

                <View style={styles.dlgActions}>
                    <Pressable onPress={closeComment} style={[styles.dlgBtn, styles.dlgBtnGhost]}>
                        <Text style={styles.dlgBtnGhostText}>Otkaži</Text>
                    </Pressable>
                    <Pressable
                        onPress={submitComment}
                        style={[styles.dlgBtn, styles.dlgBtnPrimary, !commentText.trim() && { opacity: 0.6 }]}
                        disabled={!commentText.trim()}
                    >
                        <Text style={styles.dlgBtnPrimaryText}>Sačuvaj</Text>
                    </Pressable>
                </View>
            </Dialog>
        </View>
    );

    if (typeof onPress === "function") {
        return (
            <Pressable
                onPress={onPress}
                android_ripple={{ color: "rgba(0,0,0,0.06)" }}
                style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.997 }] }, style]}
            >
                {Card}
            </Pressable>
        );
    }

    return Card;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 18,
        padding: 14,
        marginHorizontal: 16,
        marginVertical: 10,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },

    mediaWrap: { borderRadius: 14, overflow: "hidden", backgroundColor: "#e5e7eb" },
    media: { width: "100%", height: MEDIA_HEIGHT },

    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(255,255,255,0.6)",
    },

    filePlaceholder: { alignItems: "center", justifyContent: "center" },
    fileIcon: { fontSize: 34 },

    metaRow: {
        marginTop: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    userLine: { flex: 1, fontSize: 13, color: "#374151" },
    username: { fontWeight: "700", color: "#111827" },

    errorBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: "rgba(185,28,28,0.9)",
    },
    errorText: { color: "#fff", fontSize: 12, fontWeight: "600" },
    video: { alignSelf: "stretch" },

    iconBtn: {
        padding: 6,
        borderRadius: 999,
        backgroundColor: "transparent",
    },

    // ===== Dialog stilovi =====
    dlgHeader: { marginBottom: 8 },
    dlgTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },

    dlgInput: {
        minHeight: 100,
        maxHeight: 200,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: "#111827",
        backgroundColor: "#fafafa",
    },

    dlgActions: {
        marginTop: 12,
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
    },

    dlgBtn: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
    },
    dlgBtnGhost: {
        backgroundColor: "transparent",
    },
    dlgBtnGhostText: {
        color: "#374151",
        fontWeight: "600",
    },
    dlgBtnPrimary: {
        backgroundColor: "#111827",
    },
    dlgBtnPrimaryText: {
        color: "#fff",
        fontWeight: "700",
    },
    deleteButton:{
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: "#f3f4f6",
        borderRadius: 8,
        borderColor: "#d1d5db",
    }
});
