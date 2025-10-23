import React, { useState, useCallback, useEffect } from "react";
import useLogin from "../hooks/useLogin";
import useChangePassword from "../hooks/useChangePassword";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    TouchableOpacity,
    StatusBar,
    Alert,
    ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute, StackActions } from "@react-navigation/native";
import Dialog from "../components/Dialog";

const LoginScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);


    const [resetOpen, setResetOpen] = useState(false);
    const [resetEmail, setResetEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetLoading, setResetLoading] = useState(false);
    const [resetError, setResetError] = useState("");

    const { login } = useLogin();
    const { changePassword } = useChangePassword();

    useEffect(() => {
        if (route.params?.prefillEmail) setEmail(route.params.prefillEmail);
    }, [route.params?.prefillEmail]);

    const handleLogin = useCallback(async () => {
        try {
            const data = await login({ email, password });
            navigation.dispatch(
                StackActions.replace("Tabs", {
                    screen: "Home",
                    params: {
                        justLoggedIn: true,
                        user: data?.user ?? null,
                        token: data?.token ?? null,
                    },
                })
            );
        } catch (_) {}
    }, [email, password, login, navigation]);

    const onForgotPress = () => {
        setResetError("");
        setResetEmail("");
        setNewPassword("");
        setConfirmPassword("");
        setResetOpen(true);
    };

    const onSubmitReset = async () => {
        setResetError("");

        if (!resetEmail.trim()) {
            setResetError("Enter an email.");
            return;
        }

        const looksLikeEmail = /\S+@\S+\.\S+/.test(resetEmail.trim());
        if (!looksLikeEmail) {
            setResetError("Email not valid.");
            return;
        }

        if (!newPassword.trim()) {
            setResetError("Enter new password.");
            return;
        }
        if (newPassword.length < 6) {
            setResetError("Password must contain atleast 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setResetError("Password does not match.");
            return;
        }

        try {
            setResetLoading(true);

            await changePassword({
                email: resetEmail.trim(),
                newPassword: newPassword.trim(),
            });

            setResetOpen(false);
            Alert.alert("Success", "Password changed successfully.");
        } catch (e) {
            setResetError(
                (e && (e.message || e.error || e.toString())) ||
                "Error."
            );
        } finally {
            setResetLoading(false);
        }
    };

    const disabled = !email.trim() || !password.trim();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.blobOne} />
            <View style={styles.blobTwo} />

            <View style={styles.card}>
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>Sign in to continue</Text>

                <View style={styles.field}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={[styles.input, emailFocused && styles.inputFocused]}
                        placeholder="Email"
                        placeholderTextColor="#9aa4b2"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        autoComplete="email"
                        onFocus={() => setEmailFocused(true)}
                        onBlur={() => setEmailFocused(false)}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Password</Text>
                    <View style={styles.passwordWrap}>
                        <TextInput
                            style={[
                                styles.input,
                                styles.passwordInput,
                                passwordFocused && styles.inputFocused,
                            ]}
                            placeholder="Password"
                            placeholderTextColor="#9aa4b2"
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                            secureTextEntry={!showPassword}
                            textContentType="password"
                            autoComplete="password"
                            onFocus={() => setPasswordFocused(true)}
                            onBlur={() => setPasswordFocused(false)}
                        />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setShowPassword((v) => !v)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.eyeText}>{showPassword ? "Hide" : "Show"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Pressable
                    onPress={handleLogin}
                    disabled={disabled}
                    style={({ pressed }) => [
                        styles.button,
                        disabled && styles.buttonDisabled,
                        pressed && !disabled && styles.buttonPressed,
                    ]}
                >
                    <Text style={styles.buttonText}>Sign in</Text>
                </Pressable>

                <TouchableOpacity activeOpacity={0.7} onPress={onForgotPress}>
                    <Text style={styles.helpLink}>Forgot password?</Text>
                </TouchableOpacity>

                <View style={styles.accountButton}>
                    <Text>Don't have an account yet? </Text>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => navigation.navigate("Register")}
                    >
                        <Text style={styles.helpLink}>Create account here.</Text>
                    </TouchableOpacity>
                </View>
            </View>


            <Dialog
                visible={resetOpen}
                dismiss={() => !resetLoading && setResetOpen(false)}
                margin={16}
            >
                <Text style={styles.dialogTitle}>Reset password</Text>
                <Text style={styles.dialogSubtitle}>
                    Enter account email and new password.
                </Text>

                <View style={{ height: 8 }} />


                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.dialogInput}
                    placeholder="your@email.com"
                    placeholderTextColor="#9aa4b2"
                    value={resetEmail}
                    onChangeText={setResetEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoComplete="email"
                    returnKeyType="next"
                />

                <View style={{ height: 10 }} />

                <Text style={styles.label}>New password</Text>
                <TextInput
                    style={styles.dialogInput}
                    placeholder="Enter new password"
                    placeholderTextColor="#9aa4b2"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                />

                <View style={{ height: 10 }} />

                <Text style={styles.label}>Confirm new password</Text>
                <TextInput
                    style={styles.dialogInput}
                    placeholder="Re-enter new password"
                    placeholderTextColor="#9aa4b2"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    onSubmitEditing={!resetLoading ? onSubmitReset : undefined}
                    returnKeyType="done"
                />

                {!!resetError && (
                    <>
                        <View style={{ height: 10 }} />
                        <Text style={styles.errorText}>{resetError}</Text>
                    </>
                )}

                <View style={styles.dialogActions}>
                    <TouchableOpacity
                        onPress={() => setResetOpen(false)}
                        disabled={resetLoading}
                        style={[styles.secondaryBtn, resetLoading && { opacity: 0.6 }]}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.secondaryBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onSubmitReset}
                        disabled={resetLoading}
                        style={[styles.primaryBtn, resetLoading && { opacity: 0.6 }]}
                        activeOpacity={0.7}
                    >
                        {resetLoading ? (
                            <ActivityIndicator />
                        ) : (
                            <Text style={styles.primaryBtnText}>Change password</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </Dialog>
        </View>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center" },
    blobOne: {
        position: "absolute",
        width: 240,
        height: 240,
        borderRadius: 120,
        backgroundColor: "#e6f0ff",
        top: -40,
        left: -40,
    },
    blobTwo: {
        position: "absolute",
        width: 260,
        height: 260,
        borderRadius: 130,
        backgroundColor: "#f4e8ff",
        bottom: -60,
        right: -60,
    },
    card: {
        width: "88%",
        maxWidth: 420,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
    },
    title: { fontSize: 24, fontWeight: "700", marginBottom: 4 },
    subtitle: { color: "#6b7280", marginBottom: 18 },
    field: { marginBottom: 14 },
    label: { fontWeight: "600", marginBottom: 6 },
    input: {
        height: 44,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#dde3ea",
        paddingHorizontal: 12,
        backgroundColor: "#fff",
    },
    inputFocused: { borderColor: "#7c3aed" },
    passwordWrap: { position: "relative" },
    passwordInput: { paddingRight: 64 },
    eyeButton: {
        position: "absolute",
        right: 8,
        top: 7,
        height: 30,
        paddingHorizontal: 10,
        justifyContent: "center",
        borderRadius: 8,
    },
    eyeText: { color: "#7c3aed", fontWeight: "600" },
    button: {
        height: 46,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#7c3aed",
        marginTop: 6,
    },
    buttonDisabled: { backgroundColor: "#c7b6f7" },
    buttonPressed: { opacity: 0.85 },
    buttonText: { color: "#fff", fontWeight: "700" },
    helpLink: {
        textAlign: "center",
        marginTop: 12,
        color: "#7c3aed",
        fontWeight: "600",
    },
    accountButton: {
        marginTop: 10,
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
    },

    // Dialog styles
    dialogTitle: { fontSize: 18, fontWeight: "700" },
    dialogSubtitle: { color: "#6b7280", marginTop: 4 },
    dialogEmail: { fontWeight: "700", color: "#111827" },
    dialogInput: {
        height: 44,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#dde3ea",
        paddingHorizontal: 12,
        backgroundColor: "#fff",
    },
    dialogActions: {
        marginTop: 16,
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
    },
    secondaryBtn: {
        height: 42,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#dde3ea",
        alignItems: "center",
        justifyContent: "center",
    },
    secondaryBtnText: { fontWeight: "700", color: "#374151" },
    primaryBtn: {
        height: 42,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: "#7c3aed",
        alignItems: "center",
        justifyContent: "center",
    },
    primaryBtnText: { color: "#fff", fontWeight: "700" },
    errorText: { color: "#dc2626", marginTop: 4 },
});
