import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthStore } from '../stores/authStore';

export default function HomeScreen({ navigation }: any) {
    const { user, logout } = useAuthStore();

    const handleLogout = async () => {
        await logout();
    };

    return (
        <View style={styles.container}>
            <ScrollView>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.greeting}>Hoş geldin, {user?.firstName}!</Text>
                    <Text style={styles.subtitle}>Öğrenmeye devam et</Text>
                </View>

                {/* User Info Card */}
                <View style={styles.userCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
                        <Text style={styles.userEmail}>{user?.email}</Text>
                        <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
                    <View style={styles.grid}>
                        <TouchableOpacity style={styles.gridItem}>
                            <Text style={styles.gridIcon}>📚</Text>
                            <Text style={styles.gridText}>Derslerim</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.gridItem}>
                            <Text style={styles.gridIcon}>📝</Text>
                            <Text style={styles.gridText}>Sınavlar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.gridItem}>
                            <Text style={styles.gridIcon}>📊</Text>
                            <Text style={styles.gridText}>İlerleme</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.gridItem}>
                            <Text style={styles.gridIcon}>👤</Text>
                            <Text style={styles.gridText}>Profil</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>🚪 Çıkış Yap</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    header: { padding: 20, paddingTop: 60 },
    greeting: { fontSize: 28, fontWeight: 'bold', color: '#f1f5f9' },
    subtitle: { fontSize: 14, color: '#94a3b8', marginTop: 4 },
    userCard: { flexDirection: 'row', alignItems: 'center', margin: 20, padding: 16, backgroundColor: '#1a1a2e', borderRadius: 16 },
    avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#7c3aed', justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    userInfo: { marginLeft: 16 },
    userName: { fontSize: 18, fontWeight: '600', color: '#f1f5f9' },
    userEmail: { fontSize: 14, color: '#94a3b8', marginTop: 2 },
    roleText: { fontSize: 12, color: '#7c3aed', marginTop: 4, fontWeight: '600' },
    section: { padding: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: '#f1f5f9', marginBottom: 16 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    gridItem: { width: '47%', backgroundColor: '#1a1a2e', borderRadius: 12, padding: 20, alignItems: 'center' },
    gridIcon: { fontSize: 32, marginBottom: 8 },
    gridText: { color: '#f1f5f9', fontSize: 14, fontWeight: '500' },
    logoutButton: { margin: 20, padding: 16, backgroundColor: '#334155', borderRadius: 12, alignItems: 'center' },
    logoutText: { color: '#f1f5f9', fontSize: 16, fontWeight: '600' },
});
