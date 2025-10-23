import React, { useState, useCallback } from "react";
import {
    View, Text, TextInput, StyleSheet, Pressable, TouchableOpacity, StatusBar, Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import useRegister from "../hooks/useRegister";

const RegisterScreen = ()=> {
    const navigation = useNavigation();

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const { register } = useRegister();

    const passwordMismatch = confirm.length > 0 && confirm !== password;
    const weakPassword = password.length > 0 && password.length < 6;

    const disabled =
        !name.trim() || !username.trim() || !email.trim() ||
        !password || !confirm || passwordMismatch || weakPassword || submitting;

    const handleRegister = useCallback(async () => {
        setSubmitError("");
        setSubmitting(true);
        try {
            await register({ email, password, name, username });
            Alert.alert("Account registered successfully!");

            // Vrati se na Login i popuni email polje
            navigation.navigate("Login", { prefillEmail: email });
        } catch (err) {
            const message = (err && err.message) || "Error.";
            setSubmitError(message);
        } finally {
            setSubmitting(false);
        }
    }, [email, password, name, username, register, navigation]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.blobOne} />
            <View style={styles.blobTwo} />

            <View style={styles.card}>
                <Text style={styles.title}>Create account</Text>
                <Text style={styles.subtitle}>Join us and get started</Text>

                <View style={styles.field}>
                    <Text style={styles.label}>Full name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Your name"
                        placeholderTextColor="#9aa4b2"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Username</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Choose a username"
                        placeholderTextColor="#9aa4b2"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor="#9aa4b2"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        autoComplete="email"
                    />
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Password</Text>
                    <View style={styles.passwordWrap}>
                        <TextInput
                            style={[styles.input, styles.passwordInput]}
                            placeholder="Create a password"
                            placeholderTextColor="#9aa4b2"
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                            secureTextEntry={!showPassword}
                            textContentType="newPassword"
                            autoComplete="password-new"
                        />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setShowPassword((v) => !v)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.eyeText}>{showPassword ? "Hide" : "Show"}</Text>
                        </TouchableOpacity>
                    </View>
                    {weakPassword && <Text style={styles.warnText}>Too short password.</Text>}
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Confirm password</Text>
                    <View style={styles.passwordWrap}>
                        <TextInput
                            style={[styles.input, styles.passwordInput]}
                            placeholder="Repeat your password"
                            placeholderTextColor="#9aa4b2"
                            value={confirm}
                            onChangeText={setConfirm}
                            autoCapitalize="none"
                            autoCorrect={false}
                            secureTextEntry={!showConfirm}
                            textContentType="password"
                            autoComplete="password"
                        />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setShowConfirm((v) => !v)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.eyeText}>{showConfirm ? "Hide" : "Show"}</Text>
                        </TouchableOpacity>
                    </View>
                    {passwordMismatch && <Text style={styles.errorText}>Lozinke se ne poklapaju.</Text>}
                </View>

                <Pressable
                    onPress={handleRegister}
                    disabled={disabled}
                    style={({ pressed }) => [
                        styles.button,
                        disabled && styles.buttonDisabled,
                        pressed && !disabled && styles.buttonPressed,
                    ]}
                >
                    <Text style={styles.buttonText}>{submitting ? "Creating..." : "Create account"}</Text>
                </Pressable>

                {!!submitError && <Text style={styles.errorText}>{submitError}</Text>}

                <View style={styles.accountRow}>
                    <Text>Already have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Login")} activeOpacity={0.7}>
                        <Text style={styles.helpLink}>Sign in here.</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
const COLORS = {
    bg: "#f5f7fb",
    card: "#ffffff",
    text: "#0f172a",
    muted: "#64748b",
    border: "#e2e8f0",
    focus: "#6366f1",
    primary: "#4f46e5",
    primaryDark: "#4338ca",
    danger: "#ef4444",
    warn: "#f59e0b",
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
    },

    blobOne: {
        position: "absolute",
        width: 300,
        height: 300,
        backgroundColor: "#a78bfa33",
        borderRadius: 999,
        top: -40,
        right: -60,
        transform: [{ rotate: "15deg" }],
    },
    blobTwo: {
        position: "absolute",
        width: 260,
        height: 260,
        backgroundColor: "#22d3ee33",
        borderRadius: 999,
        bottom: -60,
        left: -40,
        transform: [{ rotate: "-12deg" }],
    },

    card: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: COLORS.card,
        borderRadius: 24,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 },
        elevation: 6,
    },

    title: { fontSize: 28, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    subtitle: { fontSize: 14, color: COLORS.muted, marginBottom: 24 },

    field: { marginBottom: 16 },
    label: { fontSize: 13, color: COLORS.muted, marginBottom: 8 },

    input: {
        height: 52,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: "#fff",
        color: COLORS.text,
    },

    passwordWrap: { position: "relative" },
    passwordInput: { paddingRight: 70 },
    eyeButton: {
        position: "absolute",
        right: 10,
        top: 10,
        height: 32,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f1f5f9",
    },
    eyeText: { fontSize: 12, fontWeight: "600", color: COLORS.muted },

    button: {
        height: 54,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.primary,
        marginTop: 8,
        marginBottom: 12,
        shadowColor: COLORS.primary,
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
    },
    buttonPressed: { transform: [{ scale: 0.98 }], backgroundColor: COLORS.primaryDark },
    buttonDisabled: { backgroundColor: "#c7d2fe", shadowOpacity: 0.05 },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3 },

    helpLink: { color: COLORS.muted, fontSize: 13, marginTop: 2 },

    accountRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6,
    },

    errorText: { color: COLORS.danger, textAlign: "center", marginBottom: 8, marginTop: -4 },
    warnText: { color: COLORS.warn, marginTop: 6 },
});

export default RegisterScreen;

