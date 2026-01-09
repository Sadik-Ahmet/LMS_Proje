import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import SplashScreen from '../screens/auth/SplashScreen';

// Main Screens
import CourseListScreen from '../screens/courses/CourseListScreen';
import CourseDetailScreen from '../screens/courses/CourseDetailScreen';
import MyCoursesScreen from '../screens/courses/MyCoursesScreen';
import ScannerScreen from '../screens/scanner/ScannerScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import OMRScannerScreen from '../screens/OMRScannerScreen';

import { useAuthStore } from '../store/authStore';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
    const canAccessOMR = useAuthStore((state) => state.canAccessOMR);
    const user = useAuthStore((state) => state.user);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: string;

                    if (route.name === 'Browse') {
                        iconName = focused ? 'grid' : 'grid-outline';
                    } else if (route.name === 'MyCourses') {
                        iconName = focused ? 'book' : 'book-outline';
                    } else if (route.name === 'OMR') {
                        iconName = focused ? 'scan-circle' : 'scan-circle-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    } else {
                        iconName = 'help-outline';
                    }

                    return <Icon name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#7c3aed',
                tabBarInactiveTintColor: '#9ca3af',
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#1a1a2e',
                    borderTopColor: '#334155',
                },
            })}
        >
            <Tab.Screen
                name="Browse"
                component={CourseListScreen}
                options={{ title: 'Dersler' }}
            />
            <Tab.Screen
                name="MyCourses"
                component={MyCoursesScreen}
                options={{ title: 'Derslerim' }}
            />
            {/* OMR Scanner - Only for Admin/Instructor */}
            {canAccessOMR() && (
                <Tab.Screen
                    name="OMR"
                    component={OMRScannerScreen}
                    options={{ title: 'Optik Okuyucu' }}
                />
            )}
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ title: 'Profil' }}
            />
        </Tab.Navigator>
    );
}

function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
}

function MainStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="MainTabs"
                component={MainTabs}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="CourseDetail"
                component={CourseDetailScreen}
                options={{ title: 'Ders Detayı' }}
            />
            <Stack.Screen
                name="Scanner"
                component={ScannerScreen}
                options={{ title: 'QR Tarayıcı' }}
            />
        </Stack.Navigator>
    );
}

export default function AppNavigator() {
    const { isAuthenticated, isLoading } = useAuthStore();

    if (isLoading) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
    );
}

