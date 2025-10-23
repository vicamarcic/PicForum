import React, { useState, memo } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Image,
    ActivityIndicator,
    Alert,
    Keyboard,
    ImageBackground,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import useUploadFile from "../hooks/useFileUpload";
import { useNavigation } from "@react-navigation/native";
import { VideoView, useVideoPlayer } from "expo-video";

function VideoPreview({ uri }) {
    const player = useVideoPlayer(uri);
    return (
        <VideoView
            style={styles.fullImage}
            player={player}
            nativeControls
            contentFit="contain"
        />
    );
}

export default function UploadScreen() {
    const [asset, setAsset] = useState(null);
    const [description, setDescription] = useState("");
    const { upload, uploading } = useUploadFile();
    const navigation = useNavigation();

    const ensureNameAndMime = (a) => {
        if (!a) return a;
        const nameFromUri =
            a.fileName || a.name || a.uri?.split("/")?.pop() || `file_${Date.now()}`;
        const mime =
            a.mimeType ||
            (a.type === "image" ? "image/*" : a.type === "video" ? "video/*" : undefined);
        return { ...a, name: nameFromUri, mimeType: mime };
    };

    const pickFromGallery = async () => {
        try {
            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (perm.status !== "granted") {
                Alert.alert("Permission needed", "Enable permission.");
                return;
            }
            const res = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images", "videos"],
                allowsEditing: false,
                quality: 1,
            });
            if (res.canceled) return;
            const a = res.assets?.[0];
            if (a) setAsset(ensureNameAndMime(a));
        } catch {
            Alert.alert("Error", "Can't open gallery.");
        }
    };

    const handleUpload = async () => {
        try {
            const data = await upload(asset, description);
            Alert.alert("Success", data?.message || "File uploaded successfully.");
            setAsset(null);
            setDescription("");
        } catch (e) {
            const msg = e?.response?.data?.message || e?.message || "Error";
            Alert.alert("Error", msg);
        }
    };

    const isVideo = asset?.type === "video" || asset?.mimeType?.startsWith?.("video/");
    const isImage = asset?.type === "image" || asset?.mimeType?.startsWith?.("image/");

    const handleCancel = () => {
        if (uploading) {
            Alert.alert(
                "Cancel upload?",
                "Upload is in progress. Do you want to cancel and go back to Home?",
                [
                    { text: "No" },
                    {
                        text: "Yes",
                        style: "destructive",
                        onPress: () => {
                            setAsset(null);
                            setDescription("");
                            navigation.navigate("Home");
                        },
                    },
                ]
            );
        } else {
            setAsset(null);
            setDescription("");
            navigation.navigate("Home");
        }
    };

    return (
        <ImageBackground
            source={require("../../assets/background/background.png")}
            style={styles.bg}
            resizeMode="cover"
        >
            <Image
                source={require("../../assets/logo/photos.png")}
                style={styles.logo}
                resizeMode="contain"
            />

            <SafeAreaView style={styles.safe}>
                <View style={styles.container}>
                    <Pressable
                        style={[styles.lightBtn, uploading && styles.buttonDisabled]}
                        onPress={pickFromGallery}
                        disabled={uploading}
                    >
                        <Text style={styles.lightBtnText}>Gallery</Text>
                    </Pressable>

                    <View style={[styles.card, styles.select]}>
                        {asset ? (
                            <View style={styles.imageWrap}>
                                {isImage && (
                                    <Image
                                        source={{ uri: asset.uri }}
                                        style={styles.fullImage}
                                        resizeMode="contain"
                                    />
                                )}
                                {isVideo && <VideoPreview uri={asset.uri} />}
                            </View>
                        ) : (
                            <Text style={styles.selectText}>Choose from gallery</Text>
                        )}
                    </View>

                    <TextInput
                        placeholder="Description (optional)"
                        placeholderTextColor="#64748B"
                        value={description}
                        onChangeText={setDescription}
                        style={styles.input}
                        editable={!uploading}
                        onSubmitEditing={() => Keyboard.dismiss()}
                    />

                    {uploading ? (
                        <View style={styles.loadingRow}>
                            <ActivityIndicator />
                            <Text style={styles.loadingText}>Uploading..</Text>
                        </View>
                    ) : null}

                    <View style={styles.actions}>
                        <Pressable
                            style={[styles.lightOutlineBtn, uploading && styles.buttonDisabled]}
                            onPress={handleCancel}
                        >
                            <Text style={styles.lightOutlineBtnText}>Cancel</Text>
                        </Pressable>

                        <Pressable
                            style={[styles.lightBtnn, (!asset || uploading) && styles.buttonDisabled]}
                            onPress={handleUpload}
                            disabled={!asset || uploading}
                        >
                            <Text style={styles.lightBtnText}>Upload</Text>
                        </Pressable>
                    </View>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const LIGHT_BG = "#FFFFFF";
const LIGHT_CARD = "#FFFFFF";
const LIGHT_BORDER = "#E2E8F0";
const LIGHT_MUTED = "#475569";
const DARK_TEXT = "#0F172A";

const styles = StyleSheet.create({
    bg: { flex: 1 },
    safe: { flex: 1 },
    container: { flex: 1, padding: 16, gap: 12, paddingTop: 8 },
    card: {
        backgroundColor: LIGHT_CARD,
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
    },
    select: {
        alignItems: "center",
        justifyContent: "center",
        minHeight: 320,
    },
    imageWrap: {
        width: "100%",
        height: 320,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
    },
    fullImage: { width: "100%", height: "100%" },
    selectText: { color: LIGHT_MUTED },

    input: {
        backgroundColor: LIGHT_BG,
        color: DARK_TEXT,
        borderRadius: 12,
        padding: 12,
        minHeight: 80, // isto kao pre
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
        textAlignVertical: "top",
    },

    loadingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    loadingText: { color: LIGHT_MUTED },

    actions: {
        flexDirection: "row",
        gap: 12,
        marginTop: "auto",
        marginBottom: 40,
    },

    lightBtn: {
        backgroundColor: LIGHT_BG,
        paddingVertical:14,
        alignItems: "center",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    lightBtnn: {
        flex:1,
        backgroundColor: LIGHT_BG,
        paddingVertical: 14,
        alignItems: "center",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    lightBtnText: { color: DARK_TEXT, fontWeight: "700", fontSize: 16 },

    lightOutlineBtn: {
        flex: 1,
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: LIGHT_BORDER,
        paddingVertical: 14,
        alignItems: "center",
        borderRadius: 10,
    },
    lightOutlineBtnText: { color: DARK_TEXT, fontWeight: "700", fontSize: 16 },

    buttonDisabled: { opacity: 0.55 },
    logo: {
        alignSelf: "center",
        width: 40,
        height: 40,
        marginTop: 47,
        marginBottom: 2,
        opacity: 0.95,
    },
});
