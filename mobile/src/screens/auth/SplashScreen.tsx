import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';

export default function SplashScreen() {
    const loadUser = useAuthStore((state) => state.loadUser);

    useEffect(() => {
        loadUser();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>LMS Platform</Text>
            <ActivityIndicator size="large" color="#2563eb" style={styles.loader} />
            <Text style={styles.subtitle}>Loading...</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2563eb',
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    loader: {
        marginVertical: 20,
    },
    subtitle: {
        fontSize: 14,
        color: '#cbd5e1',
    },
});
