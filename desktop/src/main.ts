import { app, BrowserWindow, ipcMain, screen } from 'electron';
import * as path from 'path';
import Store from 'electron-store';
import { initDatabase, saveOfflineUser, getOfflineUser } from './database';

const store = new Store();

let mainWindow: BrowserWindow | null = null;
let isExamMode = false;

// Initialize Database
initDatabase().catch(err => console.error('Failed to init DB:', err));

function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: isExamMode ? width : 1200,
        height: isExamMode ? height : 800,
        fullscreen: isExamMode,
        kiosk: isExamMode,
        frame: !isExamMode, // Hide menu bar in exam mode
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    // Load app
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    // Prevent navigation away from app in exam mode
    if (isExamMode) {
        mainWindow.webContents.on('will-navigate', (event) => {
            event.preventDefault();
        });

        // Disable shortcuts
        mainWindow.setMenu(null);

        // Prevent closing during exam
        mainWindow.on('close', (event) => {
            if (isExamMode) {
                event.preventDefault();
                const response = require('electron').dialog.showMessageBoxSync({
                    type: 'warning',
                    buttons: ['Continue Exam', 'Exit (Incomplete)'],
                    title: 'Exam in Progress',
                    message: 'Closing will mark exam as incomplete. Are you sure?',
                });

                if (response === 1) {
                    isExamMode = false;
                    mainWindow?.close();
                }
            }
        });
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Exam mode control
ipcMain.handle('enter-exam-mode', async () => {
    isExamMode = true;

    if (mainWindow) {
        // Set the existing window to fullscreen/kiosk mode
        mainWindow.setFullScreen(true);
        mainWindow.setKiosk(true);
        mainWindow.setMenu(null);

        // Prevent navigation away from app in exam mode
        mainWindow.webContents.removeAllListeners('will-navigate');
        mainWindow.webContents.on('will-navigate', (event) => {
            event.preventDefault();
        });
    }

    return { success: true };
});

ipcMain.handle('exit-exam-mode', async () => {
    isExamMode = false;

    if (mainWindow) {
        mainWindow.setFullScreen(false);
        mainWindow.setKiosk(false);
        mainWindow.setMenu(null);
    }

    return { success: true };
});

// Local storage for offline data
ipcMain.handle('store-get', async (_, key: string) => {
    return store.get(key);
});

ipcMain.handle('store-set', async (_, key: string, value: any) => {
    store.set(key, value);
    return { success: true };
});

ipcMain.handle('store-delete', async (_, key: string) => {
    store.delete(key);
    return { success: true };
});

// SEB File Handlers
ipcMain.handle('download-seb-file', async (_, { url, filename }: { url: string; filename: string }) => {
    try {
        const { app } = require('electron');
        const https = require('https');
        const http = require('http');
        const fs = require('fs');
        const path = require('path');

        const downloadsPath = app.getPath('downloads');
        const filePath = path.join(downloadsPath, filename);

        const protocol = url.startsWith('https') ? https : http;

        return new Promise((resolve) => {
            const file = fs.createWriteStream(filePath);
            protocol.get(url, (response: any) => {
                response.pipe(file);
                file.on('finish', () => {
                    file.close();
                    resolve({ success: true, filePath });
                });
            }).on('error', (err: Error) => {
                fs.unlink(filePath, () => { });
                resolve({ success: false, error: err.message });
            });
        });
    } catch (err: any) {
        return { success: false, error: err.message };
    }
});

ipcMain.handle('open-seb-file', async (_, filePath: string) => {
    try {
        const { shell } = require('electron');
        await shell.openPath(filePath);
        return { success: true };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
});

// Database IPC Handlers
ipcMain.handle('db-save-user', async (_, { user, token }) => {
    try {
        await saveOfflineUser(user, token);
        return { success: true };
    } catch (err: any) {
        console.error('db-save-user error:', err);
        return { success: false, error: err.message };
    }
});

ipcMain.handle('db-get-user', async () => {
    try {
        const user = await getOfflineUser();
        return { success: true, user };
    } catch (err: any) {
        console.error('db-get-user error:', err);
        return { success: false, error: err.message };
    }
});

// App lifecycle
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });
}

// Disable hardware acceleration for better compatibility
app.disableHardwareAcceleration();

// Security: Certificate error handling
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
    // In development, trust self-signed certificates
    if (process.env.NODE_ENV === 'development') {
        event.preventDefault();
        callback(true);
    } else {
        callback(false);
    }
});
