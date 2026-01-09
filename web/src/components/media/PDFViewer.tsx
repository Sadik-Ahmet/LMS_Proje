'use client';

import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
    pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
}

interface PDFViewerProps {
    fileUrl: string;
    title?: string;
}

export default function PDFViewer({ fileUrl, title }: PDFViewerProps) {
    const [numPages, setNumPages] = useState<number>(0);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [scale, setScale] = useState<number>(1.0);
    const [searchText, setSearchText] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
        setPageNumber(1);
    }

    const goToPrevPage = () => {
        setPageNumber((prev) => Math.max(prev - 1, 1));
    };

    const goToNextPage = () => {
        setPageNumber((prev) => Math.min(prev + 1, numPages));
    };

    const zoomIn = () => {
        setScale((prev) => Math.min(prev + 0.2, 3.0));
    };

    const zoomOut = () => {
        setScale((prev) => Math.max(prev - 0.2, 0.5));
    };

    const resetZoom = () => {
        setScale(1.0);
    };

    const handleSearch = () => {
        if (searchText.trim()) {
            setIsSearching(true);
            // TODO: Implement text search in PDF
            // This would require accessing PDF text content
            setTimeout(() => setIsSearching(false), 1000);
        }
    };

    return (
        <div className="pdf-viewer-container bg-gray-100 rounded-lg overflow-hidden">
            {/* Header */}
            <div className="pdf-header bg-white border-b px-4 py-3 flex items-center justify-between">
                <div>
                    {title && <h3 className="font-medium text-gray-900">{title}</h3>}
                    <p className="text-sm text-gray-500">
                        Page {pageNumber} of {numPages}
                    </p>
                </div>

                {/* Controls */}
                <div className="flex items-center space-x-2">
                    {/* Zoom Controls */}
                    <button
                        onClick={zoomOut}
                        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
                        title="Zoom Out"
                    >
                        🔍−
                    </button>
                    <span className="text-sm text-gray-700">{Math.round(scale * 100)}%</span>
                    <button
                        onClick={zoomIn}
                        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
                        title="Zoom In"
                    >
                        🔍+
                    </button>
                    <button
                        onClick={resetZoom}
                        className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
                        title="Reset Zoom"
                    >
                        Reset
                    </button>

                    {/* Search */}
                    <div className="flex items-center space-x-1 ml-4">
                        <input
                            type="text"
                            placeholder="Search in PDF..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            className="px-3 py-1 border rounded text-sm w-48"
                        />
                        <button
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:opacity-50"
                        >
                            {isSearching ? '...' : '🔍'}
                        </button>
                    </div>
                </div>
            </div>

            {/* PDF Document */}
            <div className="pdf-content overflow-auto" style={{ maxHeight: '70vh' }}>
                <div className="flex justify-center p-4">
                    <Document
                        file={fileUrl}
                        onLoadSuccess={onDocumentLoadSuccess}
                        loading={
                            <div className="flex items-center justify-center p-8">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                                    <p className="text-gray-600">Loading PDF...</p>
                                </div>
                            </div>
                        }
                        error={
                            <div className="text-center p-8">
                                <p className="text-red-500">Failed to load PDF</p>
                            </div>
                        }
                    >
                        <Page
                            pageNumber={pageNumber}
                            scale={scale}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                        />
                    </Document>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="pdf-footer bg-white border-t px-4 py-3 flex items-center justify-between">
                <button
                    onClick={goToPrevPage}
                    disabled={pageNumber <= 1}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    ← Previous
                </button>

                <div className="flex items-center space-x-2">
                    <input
                        type="number"
                        min={1}
                        max={numPages}
                        value={pageNumber}
                        onChange={(e) => {
                            const page = parseInt(e.target.value);
                            if (page >= 1 && page <= numPages) {
                                setPageNumber(page);
                            }
                        }}
                        className="w-16 px-2 py-1 border rounded text-center"
                    />
                    <span className="text-gray-600">/ {numPages}</span>
                </div>

                <button
                    onClick={goToNextPage}
                    disabled={pageNumber >= numPages}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next →
                </button>
            </div>
        </div>
    );
}
