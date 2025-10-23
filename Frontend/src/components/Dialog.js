import React from 'react';
import {
    StyleSheet,
    View,
    Modal,
    TouchableWithoutFeedback,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';

export default function Dialog({ children, visible, transparent = true, dismiss, margin }) {
    return (
        <Modal
            visible={visible}
            transparent={transparent}
            onRequestClose={dismiss}
            animationType="fade"
        >
            <KeyboardAvoidingView
                style={styles.modalRoot}
                behavior={Platform.select({ ios: 'padding', android: undefined })}
            >
                <TouchableWithoutFeedback onPress={dismiss}>
                    <View style={styles.modalOverlay} />
                </TouchableWithoutFeedback>

                <View style={[styles.modalContent, margin ? { margin } : null]}>
                    {children}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalRoot: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        width: '88%',
        maxWidth: 480,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
    },
});
