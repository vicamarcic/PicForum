import React, { useEffect, useCallback, useState } from "react";
import {
    View,
    Text,
    FlatList,
    SafeAreaView,
    ActivityIndicator,
    RefreshControl,
    StyleSheet,
    Image,
    ImageBackground,
    StyleSheet as RNStyleSheet,
} from "react-native";
import useFileList from "../hooks/useFileList";
import FileCard from "../components/FileCard";

const UUID_RE =
    /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/;

function extractUUID(item) {
    if (typeof item?.id === 'string') return item.id;
    if (typeof item?.fileId === 'string') return item.fileId;
    const keyLeft = typeof item?.key === 'string' ? item.key.split('::')[0] : null;
    for (const s of [item?.url, item?.source?.uri, keyLeft, item?.name]) {
        if (typeof s === 'string') {
            const m = s.match(UUID_RE);
            if (m) return m[0];
        }
    }
    return null;
}

export default function HomeScreen() {
    const { files, loading, error, fetchFiles } = useFileList();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await fetchFiles();
        } finally {
            setRefreshing(false);
        }
    }, [fetchFiles]);


    return (
        <View style={styles.root}>
            <ImageBackground
                source={require("../../assets/background/background.png")}
                style={RNStyleSheet.absoluteFillObject}
                resizeMode="cover"
            />

            <SafeAreaView style={styles.safe}>
                {loading && files.length === 0 ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" />
                        <Text style={styles.hint}>Loading…</Text>
                    </View>
                ) : (
                    <>
                        {error ? (
                            <View style={[styles.center, { paddingHorizontal: 16 }]}>
                                <Text style={styles.error} numberOfLines={3}>
                                    {String(error)}
                                </Text>
                                <Text style={styles.hint}>Scroll down to refresh</Text>
                            </View>
                        ) : null}

                        <FlatList
                            data={files}
                            keyExtractor={(item, index) =>
                                typeof item === "object"
                                    ? String(item.key || item.relPath || item.url || item.name || `file-${index}`)
                                    : typeof item === "string"
                                        ? `${item}::${index}`
                                        : `file-${index}`
                            }
                            renderItem={({ item }) => <FileCard file={item} fetchFiles={fetchFiles} fileId={extractUUID(item)}/>}
                            ListHeaderComponent={
                                <Image
                                    source={require("../../assets/logo/photos.png")}
                                    style={styles.logo}
                                />
                            }
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            contentContainerStyle={{
                                paddingBottom: 35,
                                ...(files.length === 0 ? { flexGrow: 1, justifyContent: "center" } : null),
                            }}
                            ListEmptyComponent={
                                <View style={styles.center}>
                                    <Text style={styles.hint}>No files to show.</Text>
                                </View>
                            }
                        />
                    </>
                )}
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    safe: { flex: 1, backgroundColor: "transparent" },
    header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
    title: { fontSize: 22, fontWeight: "700", color: "#111827" },
    subtitle: { fontSize: 13, color: "#6b7280", marginTop: 2 },
    center: { alignItems: "center", justifyContent: "center", paddingVertical: 24 },
    hint: { marginTop: 10, color: "#6b7280" },
    error: { color: "#b91c1c", textAlign: "center", fontWeight: "600" },
    logo: {
        alignSelf: "center",
        width: 40,
        height: 40,
        marginBottom: 4,
        opacity: 0.95,
    },
});

