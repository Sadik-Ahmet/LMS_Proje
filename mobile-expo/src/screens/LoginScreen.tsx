import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { useAuthStore } from '../stores/authStore';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const login = useAuthStore((state) => state.login);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Hata', 'E-posta ve şifre gereklidir');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
        } catch (error: any) {
            Alert.alert('Hata', error.message || 'Giriş başarısız');
        } finally {
            setLoading(false);
        }
    };

    const fillDemoCredentials = (role: 'student' | 'instructor' | 'admin') => {
        const credentials = {
            student: { email: 'student@test.com', password: 'test123' },
            instructor: { email: 'instructor@test.com', password: 'test123' },
            admin: { email: 'admin@test.com', password: 'test123' },
        };
        setEmail(credentials[role].email);
        setPassword(credentials[role].password);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.content}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoIcon}>📚</Text>
                        <Text style={styles.title}>LMS Platform</Text>
                        <Text style={styles.subtitle}>Güvenli öğrenme ortamına hoş geldiniz</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        <Text style={styles.inputLabel}>E-posta</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="ornek@email.com"
                            placeholderTextColor="#64748b"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <Text style={styles.inputLabel}>Şifre</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#64748b"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Giriş Yap</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Demo Credentials */}
                    <View style={styles.demoContainer}>
                        <Text style={styles.demoTitle}>Demo Hesapları</Text>
                        <View style={styles.demoButtons}>
                            <TouchableOpacity
                                style={styles.demoButton}
                                onPress={() => fillDemoCredentials('student')}>
                                <Text style={styles.demoButtonText}>🎓 Öğrenci</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.demoButton}
                                onPress={() => fillDemoCredentials('instructor')}>
                                <Text style={styles.demoButtonText}>👨‍🏫 Eğitmen</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.demoButton}
                                onPress={() => fillDemoCredentials('admin')}>
                                <Text style={styles.demoButtonText}>⚙️ Admin</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1a',
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoIcon: {
        fontSize: 56,
        marginBottom: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#f1f5f9',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#94a3b8',
    },
    formContainer: {
        backgroundColor: '#1a1a2e',
        borderRadius: 16,
        padding: 24,
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#94a3b8',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#0f0f1a',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        fontSize: 16,
        color: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#334155',
    },
    button: {
        backgroundColor: '#7c3aed',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    demoContainer: {
        backgroundColor: '#1a1a2e',
        borderRadius: 12,
        padding: 16,
    },
    demoTitle: {
        color: '#94a3b8',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 12,
    },
    demoButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    demoButton: {
        backgroundColor: '#0f0f1a',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#334155',
    },
    demoButtonText: {
        color: '#f1f5f9',
        fontSize: 12,
        fontWeight: '500',
    },
});
