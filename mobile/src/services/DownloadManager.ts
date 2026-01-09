/**
 * Download Manager Service
 * Manages offline content downloading and storage
 * Contract requirement: İndirme (Offline Content) - 1.0 points
 */

import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DownloadProgress {
    bytesWritten: number;
    contentLength: number;
    progress: number; // 0-100
}

export interface DownloadItem {
    id: string;
    url: string;
    filename: string;
    filepath: string;
    type: 'video' | 'pdf' | 'document' | 'other';
    courseId: string;
    moduleId?: string;
    size?: number;
    status: 'queued' | 'downloading' | 'completed' | 'error';
    progress: number;
    createdAt: string;
}

const DOWNLOADS_STORAGE_KEY = '@downloads';
const DOWNLOAD_DIR = `${RNFS.DocumentDirectoryPath}/lms-downloads`;

/**
 * Initialize download directory
 */
export async function initDownloadManager(): Promise<void> {
    try {
        const exists = await RNFS.exists(DOWNLOAD_DIR);
        if (!exists) {
            await RNFS.mkdir(DOWNLOAD_DIR);
        }
    } catch (error) {
        console.error('Init download manager error:', error);
    }
}

/**
 * Download a file with progress tracking
 */
export async function downloadFile(
    url: string,
    filename: string,
    courseId: string,
    type: DownloadItem['type'],
    moduleId?: string,
    onProgress?: (progress: DownloadProgress) => void
): Promise<string> {
    await initDownloadManager();

    const filepath = `${DOWNLOAD_DIR}/${filename}`;
    const downloadId = `${courseId}-${Date.now()}`;

    // Add to download list
    const downloadItem: DownloadItem = {
        id: downloadId,
        url,
        filename,
        filepath,
        type,
        courseId,
        moduleId,
        status: 'downloading',
        progress: 0,
        createdAt: new Date().toISOString()
    };

    await saveDownloadItem(downloadItem);

    try {
        const result = await RNFS.downloadFile({
            fromUrl: url,
            toFile: filepath,
            progress: (res) => {
                const progress = (res.bytesWritten / res.contentLength) * 100;

                // Update progress in storage
                updateDownloadProgress(downloadId, progress);

                // Callback
                if (onProgress) {
                    onProgress({
                        bytesWritten: res.bytesWritten,
                        contentLength: res.contentLength,
                        progress
                    });
                }
            },
            progressInterval: 500
        }).promise;

        if (result.statusCode === 200) {
            // Get file stats
            const stat = await RNFS.stat(filepath);

            // Mark as completed
            await updateDownloadItem(downloadId, {
                status: 'completed',
                progress: 100,
                size: parseInt(stat.size)
            });

            return filepath;
        } else {
            throw new Error(`Download failed with status ${result.statusCode}`);
        }
    } catch (error) {
        console.error('Download error:', error);

        // Mark as error
        await updateDownloadItem(downloadId, {
            status: 'error',
            progress: 0
        });

        throw error;
    }
}

/**
 * Get all downloads
 */
export async function getDownloads(): Promise<DownloadItem[]> {
    try {
        const data = await AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Get downloads error:', error);
        return [];
    }
}

/**
 * Get downloads for a specific course
 */
export async function getCourseDownloads(courseId: string): Promise<DownloadItem[]> {
    const downloads = await getDownloads();
    return downloads.filter(d => d.courseId === courseId);
}

/**
 * Save download item
 */
async function saveDownloadItem(item: DownloadItem): Promise<void> {
    try {
        const downloads = await getDownloads();
        downloads.push(item);
        await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(downloads));
    } catch (error) {
        console.error('Save download item error:', error);
    }
}

/**
 * Update download item
 */
async function updateDownloadItem(
    id: string,
    updates: Partial<DownloadItem>
): Promise<void> {
    try {
        const downloads = await getDownloads();
        const index = downloads.findIndex(d => d.id === id);

        if (index !== -1) {
            downloads[index] = { ...downloads[index], ...updates };
            await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(downloads));
        }
    } catch (error) {
        console.error('Update download item error:', error);
    }
}

/**
 * Update download progress
 */
async function updateDownloadProgress(id: string, progress: number): Promise<void> {
    await updateDownloadItem(id, { progress });
}

/**
 * Delete a downloaded file
 */
export async function deleteDownload(id: string): Promise<boolean> {
    try {
        const downloads = await getDownloads();
        const download = downloads.find(d => d.id === id);

        if (!download) return false;

        // Delete file
        const exists = await RNFS.exists(download.filepath);
        if (exists) {
            await RNFS.unlink(download.filepath);
        }

        // Remove from list
        const updated = downloads.filter(d => d.id !== id);
        await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(updated));

        return true;
    } catch (error) {
        console.error('Delete download error:', error);
        return false;
    }
}

/**
 * Get total download size
 */
export async function getTotalDownloadSize(): Promise<number> {
    try {
        const downloads = await getDownloads();
        return downloads
            .filter(d => d.status === 'completed' && d.size)
            .reduce((total, d) => total + (d.size || 0), 0);
    } catch (error) {
        return 0;
    }
}

/**
 * Clear all downloads
 */
export async function clearAllDownloads(): Promise<void> {
    try {
        const downloads = await getDownloads();

        // Delete all files
        for (const download of downloads) {
            const exists = await RNFS.exists(download.filepath);
            if (exists) {
                await RNFS.unlink(download.filepath);
            }
        }

        // Clear storage
        await AsyncStorage.removeItem(DOWNLOADS_STORAGE_KEY);
    } catch (error) {
        console.error('Clear all downloads error:', error);
    }
}

/**
 * Check if file is downloaded
 */
export async function isFileDownloaded(url: string): Promise<boolean> {
    const downloads = await getDownloads();
    const download = downloads.find(d => d.url === url && d.status === 'completed');

    if (!download) return false;

    const exists = await RNFS.exists(download.filepath);
    return exists;
}

/**
 * Get downloaded file path
 */
export async function getDownloadedFilePath(url: string): Promise<string | null> {
    const downloads = await getDownloads();
    const download = downloads.find(d => d.url === url && d.status === 'completed');

    if (!download) return null;

    const exists = await RNFS.exists(download.filepath);
    return exists ? download.filepath : null;
}
