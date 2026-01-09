import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ActivityIndicator,
    Alert,
    TextInput,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

interface RouteParams {
    pdfUrl: string;
    title?: string;
    moduleId?: string;
    lastPage?: number;
}

export default function PDFViewerScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { pdfUrl, title, moduleId, lastPage = 1 } = route.params as RouteParams;

    const [currentPage, setCurrentPage] = useState(lastPage);
    const [totalPages, setTotalPages] = useState(0);
    const [scale, setScale] = useState(1.0);
    const [isLoading, setIsLoading] = useState(true);
    const [showToolbar, setShowToolbar] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [showSearch, setShowSearch] = useState(false);

    const pdfRef = React.useRef<Pdf>(null);

    const onLoadComplete = (numberOfPages: number) => {
        setTotalPages(numberOfPages);
        setIsLoading(false);
    };

    const onPageChanged = (page: number, numberOfPages: number) => {
        setCurrentPage(page);

        // Save progress
        if (moduleId) {
            saveProgress(page);
        }
    };

    const onError = (error: any) => {
        console.error('PDF load error:', error);
        Alert.alert(
            'Failed to Load PDF',
            'Could not load the document. Please check your connection and try again.',
            [
                { text: 'Retry', onPress: () => setIsLoading(true) },
                { text: 'Go Back', onPress: () => navigation.goBack() },
            ]
        );
    };

    const saveProgress = async (page: number) => {
        try {
            // TODO: Call API to save progress
            // await apiClient.post(`/modules/${moduleId}/progress`, {
            //   position: page,
            //   completed: page >= totalPages,
            // });
            console.log('Progress saved: page', page);
        } catch (error) {
            console.error('Failed to save progress:', error);
        }
    };

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages && pdfRef.current) {
            pdfRef.current.setPage(page);
        }
    };

    const handleZoomIn = () => {
        setScale(Math.min(scale + 0.2, 3.0));
    };

    const handleZoomOut = () => {
        setScale(Math.max(scale - 0.2, 0.5));
    };

    const handleSearch = () => {
        if (searchText.trim()) {
            // TODO: Implement search functionality
            // react-native-pdf doesn't have built-in search
            // Would need to implement with react-native-pdf-light or custom solution
            Alert.alert('Search', `Searching for: ${searchText}`);
        }
    };

    return (
        <View style={styles.container}>
            {/* Top toolbar */}
            <View style={[styles.toolbar, !showToolbar && styles.toolbarHidden]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-left" size={24} color="#111827" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.title} numberOfLines={1}>
                        {title || 'Document'}
                    </Text>
                    <Text style={styles.pageInfo}>
                        Page {currentPage} of {totalPages}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => setShowSearch(!showSearch)}
                >
                    <Icon name="magnify" size={24} color="#111827" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => Alert.alert('Bookmarks', 'Bookmark feature coming soon')}
                >
                    <Icon name="bookmark-outline" size={24} color="#111827" />
                </TouchableOpacity>
            </View>

            {/* Search bar */}
            {showSearch && (
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search in document..."
                        value={searchText}
                        onChangeText={setSearchText}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                    <TouchableOpacity
                        style={styles.searchButton}
                        onPress={handleSearch}
                    >
                        <Icon name="magnify" size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            )}

            {/* PDF Viewer */}
            <View style={styles.pdfContainer}>
                <Pdf
                    ref={pdfRef}
                    source={{ uri: pdfUrl, cache: true }}
                    style={styles.pdf}
                    onLoadComplete={onLoadComplete}
                    onPageChanged={onPageChanged}
                    onError={onError}
                    enablePaging
                    horizontal
                    spacing={0}
                    page={currentPage}
                    scale={scale}
                    minScale={0.5}
                    maxScale={3.0}
                    singlePage={false}
                    fitPolicy={0} // 0: fit width, 1: fit height, 2: fit both
                    trustAllCerts={false}
                />

                {/* Loading indicator */}
                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#4F46E5" />
                        <Text style={styles.loadingText}>Loading document...</Text>
                    </View>
                )}
            </View>

            {/* Bottom controls */}
            <View style={[styles.bottomControls, !showToolbar && styles.toolbarHidden]}>
                <View style={styles.navigationControls}>
                    <TouchableOpacity
                        style={[
                            styles.navButton,
                            currentPage === 1 && styles.navButtonDisabled,
                        ]}
                        onPress={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        <Icon name="chevron-left" size={24} color={currentPage === 1 ? '#9CA3AF' : '#4F46E5'} />
                    </TouchableOpacity>

                    <View style={styles.pageIndicator}>
                        <Text style={styles.pageText}>{currentPage}</Text>
                        <Text style={styles.pageSlash}>/</Text>
                        <Text style={styles.pageTotalText}>{totalPages}</Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.navButton,
                            currentPage === totalPages && styles.navButtonDisabled,
                        ]}
                        onPress={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        <Icon name="chevron-right" size={24} color={currentPage === totalPages ? '#9CA3AF' : '#4F46E5'} />
                    </TouchableOpacity>
                </View>

                <View style={styles.zoomControls}>
                    <TouchableOpacity
                        style={styles.zoomButton}
                        onPress={handleZoomOut}
                        disabled={scale <= 0.5}
                    >
                        <Icon name="magnify-minus" size={24} color={scale <= 0.5 ? '#9CA3AF' : '#111827'} />
                    </TouchableOpacity>

                    <Text style={styles.zoomText}>{Math.round(scale * 100)}%</Text>

                    <TouchableOpacity
                        style={styles.zoomButton}
                        onPress={handleZoomIn}
                        disabled={scale >= 3.0}
                    >
                        <Icon name="magnify-plus" size={24} color={scale >= 3.0 ? '#9CA3AF' : '#111827'} />
                    </TouchableOpacity>
                </View>

                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => Alert.alert('Download', 'Downloading for offline viewing...')}
                    >
                        <Icon name="download" size={20} color="#4F46E5" />
                        <Text style={styles.actionText}>Download</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => Alert.alert('Share', 'Share functionality coming soon')}
                    >
                        <Icon name="share-variant" size={20} color="#4F46E5" />
                        <Text style={styles.actionText}>Share</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Toggle toolbar button */}
            <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => setShowToolbar(!showToolbar)}
            >
                <Icon
                    name={showToolbar ? 'chevron-down' : 'chevron-up'}
                    size={20}
                    color="#6B7280"
                />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    toolbar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 3,
    },
    toolbarHidden: {
        transform: [{ translateY: -200 }],
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 2,
    },
    pageInfo: {
        fontSize: 12,
        color: '#6B7280',
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    searchInput: {
        flex: 1,
        height: 40,
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        paddingHorizontal: 16,
        fontSize: 14,
        marginRight: 12,
    },
    searchButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#4F46E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pdfContainer: {
        flex: 1,
    },
    pdf: {
        flex: 1,
        width,
        height,
    },
    loadingContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#6B7280',
    },
    bottomControls: {
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 3,
    },
    navigationControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    navButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    navButtonDisabled: {
        opacity: 0.4,
    },
    pageIndicator: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginHorizontal: 32,
    },
    pageText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4F46E5',
    },
    pageSlash: {
        fontSize: 18,
        color: '#9CA3AF',
        marginHorizontal: 4,
    },
    pageTotalText: {
        fontSize: 18,
        color: '#6B7280',
    },
    zoomControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    zoomButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    zoomText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginHorizontal: 24,
        minWidth: 60,
        textAlign: 'center',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#EEF2FF',
    },
    actionText: {
        marginLeft: 8,
        fontSize: 14,
        fontWeight: '600',
        color: '#4F46E5',
    },
    toggleButton: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
});
