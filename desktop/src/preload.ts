import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // Exam mode
    enterExamMode: () => ipcRenderer.invoke('enter-exam-mode'),
    exitExamMode: () => ipcRenderer.invoke('exit-exam-mode'),

    // Local storage
    storeGet: (key: string) => ipcRenderer.invoke('store-get', key),
    storeSet: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
    storeDelete: (key: string) => ipcRenderer.invoke('store-delete', key),

    // Offline Database
    saveUser: (user: any, token: string) => ipcRenderer.invoke('db-save-user', { user, token }),
    getOfflineUser: () => ipcRenderer.invoke('db-get-user'),

    // SEB File handling
    downloadSebFile: (url: string, filename: string) => ipcRenderer.invoke('download-seb-file', { url, filename }),
    openSebFile: (filePath: string) => ipcRenderer.invoke('open-seb-file', filePath),

    // Platform info
    getPlatform: () => process.platform,
    getVersion: () => process.versions.electron,
});

// Type definitions for TypeScript
declare global {
    interface Window {
        electronAPI: {
            enterExamMode: () => Promise<{ success: boolean }>;
            exitExamMode: () => Promise<{ success: boolean }>;
            storeGet: (key: string) => Promise<any>;
            storeSet: (key: string, value: any) => Promise<{ success: boolean }>;
            storeDelete: (key: string) => Promise<{ success: boolean }>;

            saveUser: (user: any, token: string) => Promise<{ success: boolean }>;
            getOfflineUser: () => Promise<{ success: boolean; user?: any }>;

            downloadSebFile: (url: string, filename: string) => Promise<{ success: boolean; filePath?: string }>;
            openSebFile: (filePath: string) => Promise<{ success: boolean }>;

            getPlatform: () => string;
            getVersion: () => string;
        };
    }
}
