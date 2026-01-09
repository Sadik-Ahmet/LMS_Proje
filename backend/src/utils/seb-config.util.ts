import { js2xml } from 'xml-js';
import crypto from 'crypto';

export interface SEBSettings {
    enabled: boolean;
    // Kiosk mode
    kioskMode: boolean;
    fullscreen: boolean;
    showTaskBar: boolean;
    showReloadButton: boolean;
    showTime: boolean;
    showAudioControl: boolean;

    // URL filtering
    allowedUrls: string[];
    blockedUrls: string[];
    allowDownloads: boolean;

    // Application blocking
    blockedApplications: string[];
    allowedApplications: string[];
    blockScreenSharing: boolean;

    // Clipboard and screenshots
    blockClipboard: boolean;
    blockScreenshot: boolean;
    blockPrintScreen: boolean;

    // Developer tools
    blockDevTools: boolean;
    blockRightClick: boolean;
    blockF12: boolean;

    // Network
    allowSpellCheck: boolean;
    allowDictation: boolean;

    // Quit settings
    quitURL?: string;
    quitPassword?: string;
}

/**
 * Generate comprehensive SEB configuration XML
 */
export function generateSEBConfig(
    examId: string,
    examTitle: string,
    startUrl: string,
    settings: SEBSettings
): string {
    const configElements: any[] = [];

    // Basic info
    configElements.push(
        { key: 'originatorVersion', type: 'string', value: 'SEB_Win_3.7.0' },
        { key: 'startURL', type: 'string', value: startUrl },
        { key: 'sendBrowserExamKey', type: 'true' }
    );

    // Kiosk mode settings
    if (settings.kioskMode) {
        configElements.push(
            { key: 'createNewDesktop', type: 'true' },
            { key: 'killExplorerShell', type: 'true' },
            { key: 'browserViewMode', type: 'integer', value: 1 } // Fullscreen
        );
    }

    configElements.push(
        { key: 'showTaskBar', type: settings.showTaskBar ? 'true' : 'false' },
        { key: 'showReloadButton', type: settings.showReloadButton ? 'true' : 'false' },
        { key: 'showTime', type: settings.showTime ? 'true' : 'false' },
        { key: 'showAudioControl', type: settings.showAudioControl ? 'true' : 'false' }
    );

    // URL filtering
    if (settings.allowedUrls.length > 0) {
        const urlFilterRules = settings.allowedUrls.map(url => ({
            dict: [
                { key: 'active', true: {} },
                { key: 'expression', string: { _text: url } },
                { key: 'action', integer: { _text: '1' } } // Allow
            ]
        }));

        configElements.push({
            key: 'urlFilterRules',
            type: 'array',
            value: urlFilterRules
        });
    }

    if (settings.blockedUrls.length > 0) {
        const blockedRules = settings.blockedUrls.map(url => ({
            dict: [
                { key: 'active', true: {} },
                { key: 'expression', string: { _text: url } },
                { key: 'action', integer: { _text: '0' } } // Block
            ]
        }));

        configElements.push({
            key: 'urlFilterRules',
            type: 'array',
            value: [...(configElements.find(e => e.key === 'urlFilterRules')?.value || []), ...blockedRules]
        });
    }

    configElements.push(
        { key: 'allowDownloads', type: settings.allowDownloads ? 'true' : 'false' }
    );

    // Application blocking
    if (settings.blockedApplications.length > 0) {
        const prohibitedProcesses = settings.blockedApplications.map(app => ({
            dict: [
                { key: 'active', true: {} },
                { key: 'os', integer: { _text: '1' } }, // All OS
                { key: 'executable', string: { _text: app } }
            ]
        }));

        configElements.push({
            key: 'prohibitedProcesses',
            type: 'array',
            value: prohibitedProcesses
        });
    }

    if (settings.allowedApplications.length > 0) {
        const permittedProcesses = settings.allowedApplications.map(app => ({
            dict: [
                { key: 'active', true: {} },
                { key: 'os', integer: { _text: '1' } },
                { key: 'executable', string: { _text: app } }
            ]
        }));

        configElements.push({
            key: 'permittedProcesses',
            type: 'array',
            value: permittedProcesses
        });
    }

    // Clipboard and screenshot blocking
    configElements.push(
        { key: 'enableClipboard', type: settings.blockClipboard ? 'false' : 'true' },
        { key: 'allowPrint', type: settings.blockScreenshot ? 'false' : 'true' },
        { key: 'enablePrintScreen', type: settings.blockPrintScreen ? 'false' : 'true' }
    );

    // Developer tools blocking
    configElements.push(
        { key: 'enableF12', type: settings.blockF12 ? 'false' : 'true' },
        { key: 'enableZoomText', type: 'false' },
        { key: 'enableZoom', type: 'false' }
    );

    if (settings.blockRightClick) {
        configElements.push({ key: 'enableRightMouseContext', type: 'false' });
    }

    // Network and input
    configElements.push(
        { key: 'allowSpellCheck', type: settings.allowSpellCheck ? 'true' : 'false' },
        { key: 'allowDictation', type: settings.allowDictation ? 'true' : 'false' }
    );

    // Quit settings
    if (settings.quitURL) {
        configElements.push({ key: 'quitURL', type: 'string', value: settings.quitURL });
    }

    if (settings.quitPassword) {
        const hashedPassword = crypto
            .createHash('sha256')
            .update(settings.quitPassword)
            .digest('hex');
        configElements.push({ key: 'hashedQuitPassword', type: 'string', value: hashedPassword });
    }

    // Additional security
    configElements.push(
        { key: 'allowSwitchToApplications', type: 'false' },
        { key: 'allowFlashFullscreen', type: 'false' },
        { key: 'allowVideoCapture', type: 'false' },
        { key: 'allowAudioCapture', type: 'false' }
    );

    // Build XML structure
    const dictContent = [];
    for (const el of configElements) {
        dictContent.push({ key: { _text: el.key } });

        if (el.type === 'string') {
            dictContent.push({ string: { _text: el.value } });
        } else if (el.type === 'integer') {
            dictContent.push({ integer: { _text: el.value } });
        } else if (el.type === 'true') {
            dictContent.push({ true: {} });
        } else if (el.type === 'false') {
            dictContent.push({ false: {} });
        } else if (el.type === 'array') {
            dictContent.push({ array: el.value });
        }
    }

    const finalObj = {
        _declaration: { _attributes: { version: '1.0', encoding: 'UTF-8' } },
        plist: {
            _attributes: { version: '1.0' },
            dict: dictContent
        }
    };

    return js2xml(finalObj, { compact: true, spaces: 4 });
}

/**
 * Generate browser exam key for SEB validation
 */
export function generateBrowserExamKey(examId: string, salt?: string): string {
    const keyData = `${examId}:${salt || Date.now()}`;
    return crypto.createHash('sha256').update(keyData).digest('hex');
}

/**
 * Validate browser exam key from headers
 */
export function validateBrowserExamKey(
    providedKey: string,
    expectedKey: string
): boolean {
    return providedKey === expectedKey;
}

/**
 * Get default secure SEB settings
 */
export function getDefaultSecureSettings(): SEBSettings {
    return {
        enabled: true,
        kioskMode: true,
        fullscreen: true,
        showTaskBar: false,
        showReloadButton: true,
        showTime: true,
        showAudioControl: false,
        allowedUrls: [],
        blockedUrls: ['*://*.google.com/*', '*://*.facebook.com/*', '*://*.twitter.com/*'],
        allowDownloads: false,
        blockedApplications: [
            'teams.exe',
            'slack.exe',
            'discord.exe',
            'whatsapp.exe',
            'telegram.exe',
            'chrome.exe',
            'firefox.exe',
            'edge.exe'
        ],
        allowedApplications: [],
        blockScreenSharing: true,
        blockClipboard: true,
        blockScreenshot: true,
        blockPrintScreen: true,
        blockDevTools: true,
        blockRightClick: true,
        blockF12: true,
        allowSpellCheck: true,
        allowDictation: false,
    };
}
