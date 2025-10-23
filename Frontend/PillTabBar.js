import React, { memo } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const FALLBACK_ACTIVE = "#0ea5e9";
const FALLBACK_INACTIVE = "#94a3b8";

const BAR_BG = "#f1f5f9";   // pozadina celog tab bara (svetlo siva)
const ACTIVE_BG = "#e5e7eb"; // aktivni segment (malo tamnije siva)
const DIVIDER = "#e2e8f0";   // boja separatora

function PillTabBar({ state, descriptors, navigation }) {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.wrapper}>
            <View
                style={[
                    styles.plate,
                    {
                        paddingBottom: Math.max(6, insets.bottom || 0), // popuni i safe-area dno istom pozadinom
                    },
                ]}
            >
                {state.routes.map((route, index) => {
                    const isFocused = state.index === index;
                    const isLast = index === state.routes.length - 1;
                    const { options } = descriptors[route.key];

                    const activeTint = options.tabBarActiveTintColor ?? FALLBACK_ACTIVE;
                    const inactiveTint = options.tabBarInactiveTintColor ?? FALLBACK_INACTIVE;
                    const color = isFocused ? activeTint : inactiveTint;

                    const rawLabel = options.tabBarLabel ?? options.title ?? route.name;
                    const label = typeof rawLabel === "string" ? rawLabel : route.name;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: "tabPress",
                            target: route.key,
                            canPreventDefault: true,
                        });
                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({ type: "tabLongPress", target: route.key });
                    };

                    const size = 20;
                    const iconEl =
                        typeof options.tabBarIcon === "function"
                            ? options.tabBarIcon({ focused: isFocused, color, size })
                            : <Text style={{ color, fontSize: size }}>•</Text>;

                    return (
                        <Pressable
                            key={route.key}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            android_ripple={
                                Platform.OS === "android"
                                    ? { color: "rgba(0,0,0,0.06)", borderless: false }
                                    : undefined
                            }
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            testID={options.tabBarTestID}
                            style={({ pressed }) => [
                                styles.item,
                                !isLast && styles.itemDivider,
                                isFocused && styles.itemActive,
                                pressed && { opacity: 0.9 },
                            ]}
                        >
                            <View style={styles.iconAndText}>
                                {iconEl}
                                {isFocused ? (
                                    <Text style={[styles.label, { color: activeTint }]} numberOfLines={1}>
                                        {label}
                                    </Text>
                                ) : null}
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

export default memo(PillTabBar);

const ITEM_HEIGHT = 42;
const ITEM_RADIUS = 16;

const styles = StyleSheet.create({
    wrapper: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        backgroundColor: "transparent",
    },
    plate: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: BAR_BG,    // jedan zajednički tab bar
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingTop: 6,
        overflow: "hidden",         // da se sve lepo iseče u zaobljenim ivicama
        shadowColor: "#000",
        shadowOpacity: 0.10,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -2 },
        elevation: 6,
        // bez gap-a: segmenti su spojeni unutar jedne trake
    },
    item: {
        flex: 1,
        minHeight: ITEM_HEIGHT,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 12,
        backgroundColor: "transparent",
    },
    itemActive: {
        backgroundColor: ACTIVE_BG, // samo aktivni ima malo tamniju pozadinu
        borderRadius: ITEM_RADIUS,
    },
    itemDivider: {
        borderRightWidth: StyleSheet.hairlineWidth, // tanki separator između segmenata
        borderRightColor: DIVIDER,
    },
    iconAndText: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
    },
});
