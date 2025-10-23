import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    SafeAreaView,
    ActivityIndicator,
    ImageBackground,
    Image,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useUserData from "../hooks/useUserData";
import useLogout from "../hooks/useLogout";
import { useNavigation } from "@react-navigation/native";

import useMyFiles from "../hooks/useMyFiles";
import FileCard from "../components/FileCard";
import useDeleteFile from "../hooks/useDeleteFile";

export default function ProfileScreen() {
    const { getUser, loading, error } = useUserData();
    const [user, setUser] = useState(null);
    const [missingId, setMissingId] = useState(false);

    useEffect(() => {
        (async () => {
            const id = await AsyncStorage.getItem("user_id");
            if (!id) {
                setMissingId(true);
                return;
            }
            const data = await getUser(id);
            if (data) setUser(data);
        })();
    }, [getUser]);

    const userId = user?.id ?? user?.userId;
    const email = user?.email;
    const username = user?.username;


    const { logout } = useLogout();
    const navigation = useNavigation();

    const { files, loading: filesLoading, error: filesError, refresh } = useMyFiles(userId);

    const getIdFromUrl = (url = "") => url.split("/").pop() || url;

    const {deleteFile} = useDeleteFile();

    const asUuidString = (raw) => {
        if (typeof raw === "string") return raw.trim();
        if (raw?.uuid) return String(raw.uuid).trim();
        if (raw?.id) return String(raw.id).trim();
        return String(raw ?? "").trim();
    };

    const renderItem = ({ item }) => {
        const kind = item.type?.startsWith("image/")
            ? "image"
            : item.type?.startsWith("video/")
                ? "video"
                : "other";

        const fileObj = {
            name: item.name || "file",
            url: item.url,
            type: item.type || "",
            description: item.description || "",
            kind,
            user: userId ? { id: userId } : null,
        };

        const fileId = asUuidString(item?.id ?? getIdFromUrl(item?.url) ?? item?.key);
        return (
            <FileCard
                 file={fileObj}
                fileId={fileId}
                style={styles.fileCard}
                canDelete
                onDelete={async (id) => {
                    const ok = await deleteFile(id);
                    if (ok) await refresh();
                    }}
              />
            );
    };

    return (
        <View style={styles.root}>
            <ImageBackground
                source={require("../../assets/background/background.png")}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
            />
            <SafeAreaView style={styles.safe}>
                <ScrollView contentContainerStyle={styles.content}>
                    <Image source={require("../../assets/logo/photos.png")} style={styles.logo} />

                    <View style={styles.card}>
                        <View style={styles.profile}>
                            <Text style={styles.title}>Profile</Text>

                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={async () => {
                                    await logout();
                                    setUser(null);
                                    setMissingId(true);
                                    navigation.reset({ index: 0, routes: [{ name: "Login" }] });
                                }}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.logoutText}>LOGOUT</Text>
                            </TouchableOpacity>
                        </View>

                        {missingId ? (
                            <Text style={styles.error}>User ID not found. Please log in.</Text>
                        ) : loading && !user ? (
                            <View style={styles.center}>
                                <ActivityIndicator size="large" />
                                <Text style={styles.hint}>Loading…</Text>
                            </View>
                        ) : error && !user ? (
                            <Text style={styles.error}>{String(error)}</Text>
                        ) : (
                            <>
                                {email ? (
                                    <View style={styles.row}>
                                        <Text style={styles.rowLabel}>Email</Text>
                                        <Text style={styles.rowValue}>{String(email)}</Text>
                                    </View>
                                ) : null}

                                {username ? (
                                    <View style={styles.row}>
                                        <Text style={styles.rowLabel}>Username</Text>
                                        <Text style={styles.rowValue}>{String(username)}</Text>
                                    </View>
                                ) : null}
                            </>
                        )}
                    </View>

                    {!missingId && (
                        <View style={styles.filesWrap}>
                            <View style={styles.filesHeader}>
                                <Text style={styles.filesTitle}>My files</Text>
                            </View>

                            {filesLoading ? (
                                <View style={styles.center}>
                                    <ActivityIndicator size="large" />
                                </View>
                            ) : filesError ? (
                                <Text style={styles.error}>{String(filesError)}</Text>
                            ) : (
                                <FlatList
                                    data={files}
                                    keyExtractor={(it) => it.key}
                                    renderItem={renderItem}
                                    ListEmptyComponent={<Text style={styles.empty}>No files.</Text>}
                                    scrollEnabled={false}
                                    contentContainerStyle={files.length === 0 && { paddingVertical: 8 }}
                                />
                            )}
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    safe: { flex: 1 },
    content: { paddingBottom: 36, minHeight: "100%" },

    logo: {
        alignSelf: "center",
        width: 96,
        height: 96,
        marginTop: 8,
        marginBottom: 12,
        resizeMode: "contain",
        opacity: 0.95,
    },

    card: {
        width: "88%",
        maxWidth: 420,
        alignSelf: "center",
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
    },

    title: { fontSize: 22, fontWeight: "700" },
    profile: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },

    logoutButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: "#f3f4f6",
        borderRadius: 8,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "#d1d5db",
    },
    logoutText: {
        fontWeight: "600",
        color: "#111827",
        letterSpacing: 0.5,
    },

    row: {
        paddingVertical: 8,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#e5e7eb",
    },
    rowLabel: { fontWeight: "600", color: "#374151", marginBottom: 2 },
    rowValue: { color: "#111827" },

    center: { alignItems: "center", justifyContent: "center", paddingVertical: 12 },
    hint: { color: "#6b7280", marginTop: 6 },
    error: { color: "#dc2626" },

    filesWrap: {
        width: "88%",
        maxWidth: 420,
        alignSelf: "center",
        marginTop: 14,
        paddingBottom: 8,
    },
    filesHeader: {
        paddingHorizontal: 4,
        paddingVertical: 8,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    filesTitle: { fontSize: 16, fontWeight: "700" },
    refreshBtn: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: "#111827",
    },
    refreshTxt: { color: "#fff", fontWeight: "600" },
    empty: { textAlign: "center", color: "#6b7280" },

    fileCard: { marginBottom: 12 },
});
