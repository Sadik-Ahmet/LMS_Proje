import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import apiClient from '../../services/api';

interface Course {
    id: string;
    code: string;
    title: string;
    description: string;
    instructor_name: string;
    enrolled_students: number;
    duration_hours: number;
    level: string;
}

export default function CourseDetailScreen({ route, navigation }: any) {
    const { courseId } = route.params;
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        fetchCourse();
    }, []);

    const fetchCourse = async () => {
        try {
            const response = await apiClient.get<{ course: Course }>(`/courses/${courseId}`);
            setCourse(response.course);
        } catch (error) {
            Alert.alert('Error', 'Failed to load course details');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        setEnrolling(true);
        try {
            await apiClient.post(`/courses/${courseId}/enroll`, {});
            Alert.alert('Success', 'Successfully enrolled in course!', [
                { text: 'OK', onPress: () => navigation.navigate('MyCourses') }
            ]);
        } catch (error: any) {
            Alert.alert('Enrollment Failed', error.response?.data?.error || 'Failed to enroll');
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!course) {
        return (
            <View style={styles.centered}>
                <Text>Course not found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.badges}>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{course.code}</Text>
                        </View>
                        {course.level && (
                            <View style={[styles.badge, styles.levelBadge]}>
                                <Text style={styles.badgeText}>{course.level}</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.title}>{course.title}</Text>
                    {course.instructor_name && (
                        <Text style={styles.instructor}>👤 {course.instructor_name}</Text>
                    )}
                </View>

                {/* Description */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About This Course</Text>
                    <Text style={styles.description}>{course.description}</Text>
                </View>

                {/* Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Course Details</Text>

                    {course.duration_hours && (
                        <View style={styles.detailRow}>
                            <Text style={styles.detailIcon}>⏱️</Text>
                            <View>
                                <Text style={styles.detailLabel}>Duration</Text>
                                <Text style={styles.detailValue}>{course.duration_hours} hours</Text>
                            </View>
                        </View>
                    )}

                    <View style={styles.detailRow}>
                        <Text style={styles.detailIcon}>👥</Text>
                        <View>
                            <Text style={styles.detailLabel}>Enrolled Students</Text>
                            <Text style={styles.detailValue}>{course.enrolled_students || 0} students</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Enroll Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.enrollButton, enrolling && styles.enrollButtonDisabled]}
                    onPress={handleEnroll}
                    disabled={enrolling}>
                    {enrolling ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.enrollButtonText}>Enroll Now</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    header: {
        backgroundColor: '#fff',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    badges: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    badge: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 4,
        marginRight: 8,
    },
    levelBadge: {
        backgroundColor: '#6b7280',
    },
    badgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8,
    },
    instructor: {
        fontSize: 14,
        color: '#6b7280',
    },
    section: {
        backgroundColor: '#fff',
        padding: 20,
        marginTop: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        color: '#4b5563',
        lineHeight: 22,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    detailIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    detailLabel: {
        fontSize: 13,
        color: '#6b7280',
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 15,
        color: '#1f2937',
        fontWeight: '500',
    },
    footer: {
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    enrollButton: {
        backgroundColor: '#10b981',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    enrollButtonDisabled: {
        backgroundColor: '#6b7280',
    },
    enrollButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
