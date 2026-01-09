'use client';

import { useEffect, useRef, useState } from 'react';

interface ScormPlayerProps {
    packageId: string;
    packageUrl: string;
    launchUrl: string;
    onComplete?: () => void;
}

// SCORM API Adapter
class ScormAPI {
    private trackingId: string | null = null;
    private apiBaseUrl: string = '/api/v1';
    private initialized: boolean = false;

    constructor() {
        // Expose API to window for SCORM content
        if (typeof window !== 'undefined') {
            (window as any).API = this;
            (window as any).API_1484_11 = this; // SCORM 2004
        }
    }

    // SCORM 1.2 Methods
    LMSInitialize(param: string): string {
        console.log('LMSInitialize called');
        this.initialized = true;
        return 'true';
    }

    LMSFinish(param: string): string {
        console.log('LMSFinish called');
        if (this.trackingId) {
            fetch(`${this.apiBaseUrl}/scorm/tracking/${this.trackingId}/terminate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            }).catch(console.error);
        }
        return 'true';
    }

    LMSGetValue(element: string): string {
        console.log('LMSGetValue:', element);

        // Synchronous read from local cache
        const cachedValue = sessionStorage.getItem(`scorm_${element}`);
        return cachedValue || '';
    }

    async LMSSetValue(element: string, value: string): Promise<string> {
        console.log('LMSSetValue:', element, '=', value);

        // Cache locally
        sessionStorage.setItem(`scorm_${element}`, value);

        // Send to server
        if (this.trackingId) {
            try {
                await fetch(`${this.apiBaseUrl}/scorm/tracking/${this.trackingId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                    body: JSON.stringify({ element, value }),
                });
            } catch (error) {
                console.error('LMSSetValue error:', error);
                return 'false';
            }
        }

        return 'true';
    }

    LMSCommit(param: string): string {
        console.log('LMSCommit called');
        // Data is already committed in LMSSetValue
        return 'true';
    }

    LMSGetLastError(): string {
        return '0'; // No error
    }

    LMSGetErrorString(errorCode: string): string {
        return 'No error';
    }

    LMSGetDiagnostic(errorCode: string): string {
        return '';
    }

    setTrackingId(id: string) {
        this.trackingId = id;
    }

    // SCORM 2004 aliases
    Initialize = this.LMSInitialize;
    Terminate = this.LMSFinish;
    GetValue = this.LMSGetValue;
    SetValue = this.LMSSetValue;
    Commit = this.LMSCommit;
    GetLastError = this.LMSGetLastError;
    GetErrorString = this.LMSGetErrorString;
    GetDiagnostic = this.LMSGetDiagnostic;
}

export default function ScormPlayer({ packageId, packageUrl, launchUrl, onComplete }: ScormPlayerProps) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const scormAPI = useRef<ScormAPI | null>(null);

    useEffect(() => {
        // Initialize SCORM API
        scormAPI.current = new ScormAPI();

        // Initialize session
        initializeSession();

        return () => {
            // Cleanup
            if (scormAPI.current) {
                scormAPI.current.LMSFinish('');
            }
        };
    }, [packageId]);

    const initializeSession = async () => {
        try {
            const response = await fetch(`/api/v1/scorm/${packageId}/initialize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });

            const data = await response.json();

            if (scormAPI.current) {
                scormAPI.current.setTrackingId(data.trackingId);
            }

            // Cache CMI data locally
            if (data.cmi) {
                sessionStorage.setItem('scorm_cmi.core.lesson_status', data.cmi.core.lesson_status);
                sessionStorage.setItem('scorm_cmi.core.lesson_location', data.cmi.core.lesson_location);
                sessionStorage.setItem('scorm_cmi.suspend_data', data.cmi.suspend_data);
                // ... cache other values
            }

            setLoading(false);
        } catch (err: any) {
            console.error('Initialize SCORM error:', err);
            setError('Failed to initialize SCORM content');
            setLoading(false);
        }
    };

    const handleIframeLoad = () => {
        console.log('SCORM content loaded');
    };

    if (error) {
        return (
            <div className="flex items-center justify-center h-96 bg-red-50 rounded-lg">
                <div className="text-center">
                    <p className="text-red-600 font-medium">{error}</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading SCORM content...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="scorm-player bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="scorm-header bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-3">
                <h3 className="font-medium">SCORM Content</h3>
            </div>

            <iframe
                ref={iframeRef}
                src={launchUrl}
                className="w-full border-0"
                style={{ height: 'calc(100vh - 200px)', minHeight: '600px' }}
                onLoad={handleIframeLoad}
                allow="autoplay; encrypted-media"
                title="SCORM Content"
            />

            <div className="scorm-footer bg-gray-50 px-4 py-2 text-sm text-gray-600 text-center">
                SCORM 1.2 Compatible Player
            </div>
        </div>
    );
}
