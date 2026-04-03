import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '../context/AuthContext';

export const unstable_settings = {
    anchor: '(tabs)',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    return (
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <AuthProvider>
                <Stack>
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen name="login" options={{ headerShown: false, title: 'Login' }} />
                    <Stack.Screen name="signup" options={{ headerShown: false, title: 'Sign Up' }} />
                    <Stack.Screen name="create-promotion" options={{ headerShown: false, title: 'New Promotion' }} />
                    <Stack.Screen name="promotion-details" options={{ headerShown: false, title: 'Promotion Details' }} />
                    <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                </Stack>
            </AuthProvider>
            <StatusBar style="auto" />
        </ThemeProvider>
    );
}
