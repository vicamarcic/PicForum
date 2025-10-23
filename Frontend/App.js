import 'react-native-gesture-handler';
import * as React from 'react';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createStaticNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import UploadScreen from './src/screens/UploadScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PillTabBar from './PillTabBar';

/* ---------------- Tabs ---------------- */
const Tabs = createBottomTabNavigator({
    initialRouteName: 'Home',
    backBehavior: 'history',

    tabBar: (props) => <PillTabBar {...props} />,

    screenOptions: {
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#94a3b8',
    },
    screens: {
        Home: {
            screen: HomeScreen,
            options: {
                tabBarIcon: ({ color, size }) => (
                    <Text style={{ fontSize: size, color }}>🏠</Text>
                ),
                tabBarLabel: 'Home',
            },
        },
        Upload: {
            screen: UploadScreen,
            options: {
                tabBarIcon: ({ color, size }) => (
                    <Text style={{ fontSize: size, color }}>⬆️</Text>
                ),
                tabBarLabel: 'Upload',
            },
        },
        Profile: {
            screen: ProfileScreen,
            options: {
                tabBarIcon: ({ color, size }) => (
                    <Text style={{ fontSize: size, color }}>👤</Text>
                ),
                tabBarLabel: 'Profile',
            },
        },
    },
});

/* --------------- Root stack --------------- */
const RootStack = createNativeStackNavigator({
    initialRouteName: 'Login',
    screenOptions: { headerShown: false },
    screens: {
        Login: LoginScreen,
        Register: RegisterScreen,
        Tabs,
    },
});

const Navigation = createStaticNavigation(RootStack);

/* ---------------- App ---------------- */
export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <Navigation />
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
