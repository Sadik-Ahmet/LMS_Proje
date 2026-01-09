import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import Pdf from 'react-native-pdf';

interface MobilePDFViewerProps {
    source: { uri: string } | number; // URI or local file
    title?: string;
}

export default function MobilePDFViewer({ source, title }: MobilePDFViewerProps) {
    const [numberOfPages, setNumberOfPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [scale, setScale] = useState(1);

    const handleLoadComplete = (numPages: number) => {
        setNumberOfPages(numPages);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const zoomIn = () => {
        setScale((prev) => Math.min(prev + 0.2, 3.0));
    };

    const zoomOut = () => {
        setScale((prev) => Math.max(prev - 0.2, 0.5));
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                {title && <Text style={styles.title}>{title}</Text>}
                <Text style={styles.pageInfo}>
                    Page {currentPage} of {numberOfPages}
                </Text>
            </View>

            {/* Zoom Controls */}
            <View style={styles.controls}>
                <TouchableOpacity style={styles.button} onPress={zoomOut}>
                    <Text style={styles.buttonText}>🔍−</Text>
                </TouchableOpacity>
                <Text style={styles.zoomText}>{Math.round(scale * 100)}%</Text>
                <TouchableOpacity style={styles.button} onPress={zoomIn}>
                    <Text style={styles.buttonText}>🔍+</Text>
                </TouchableOpacity>
            </View>

            {/* PDF Viewer */}
            <Pdf
                source={source}
                style={styles.pdf}
                scale={scale}
                onLoadComplete={handleLoadComplete}
                onPageChanged={handlePageChange}
                enablePaging={true}
                horizontal={false}
                renderActivityIndicator={() => (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#2563eb" />
                        <Text style={styles.loadingText}>Loading PDF...</Text>
                    </View>
                )}
                onError={(error) => {
                    console.error('PDF Error:', error);
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#fff',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    pageInfo: {
        fontSize: 14,
        color: '#6b7280',
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        gap: 16,
    },
    button: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f3f4f6',
        borderRadius: 4,
    },
    buttonText: {
        fontSize: 18,
    },
    zoomText: {
        fontSize: 14,
        color: '#1f2937',
        fontWeight: '600',
    },
    pdf: {
        flex: 1,
        backgroundColor: '#e5e7eb',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        color: '#6b7280',
        fontSize: 14,
    },
});
