// Electron API type definitions
export interface ElectronAPI {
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
}

declare global {
    interface Window {
        electronAPI?: ElectronAPI;
    }
}

export { };
