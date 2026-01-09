'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function ExamStartPage() {
    const params = useParams();
    const examId = params?.id;
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // In a real implementation, we would fetch exam data here
        // For now, we just want to verify SEB loads the page
        if (examId) {
            setLoading(false);
        }
    }, [examId]);

    if (loading) return <div className="flex items-center justify-center p-8">Loading Exam...</div>;
    if (error) return <div className="flex items-center justify-center p-8 text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Fixed Header */}
            <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50 h-16 flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold text-gray-800">Exam Runner</h1>
                    <span className="bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded font-mono hidden sm:inline-block">
                        ID: {examId}
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-500 hidden sm:block">
                        Safe Exam Browser Active
                    </div>
                    <button
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 font-medium transition-colors"
                        onClick={() => window.location.href = `${window.location.pathname}/finish`}
                    >
                        Quit Exam
                    </button>
                </div>
            </header>

            {/* Main Content with top padding for header */}
            <main className="pt-24 px-4 w-full max-w-4xl mx-auto">
                <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md flex items-start gap-3">
                        <div className="text-blue-600 mt-1">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="font-semibold text-blue-900">Exam Session Started</h3>
                            <p className="text-sm text-blue-800 mt-1">
                                You are correctly viewing this page within the Safe Exam Browser environment.
                                The "Quit Exam" button is now pinned to the top header for easy access.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold mb-2 text-gray-900">General General Knowledge Quiz</h2>
                            <p className="text-gray-600">Please answer all questions below.</p>
                        </div>

                        {/* Simplified placeholder questions */}
                        <div className="space-y-6">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="border border-gray-200 p-6 rounded-lg hover:border-blue-300 transition-colors">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-bold text-lg text-gray-800">Question {i}</h3>
                                        <span className="text-sm text-gray-500">10 Points</span>
                                    </div>
                                    <p className="text-gray-700 mb-4">
                                        This is a placeholder for question text. The actual exam content will be fetched from the backend in the next step.
                                    </p>
                                    <div className="space-y-2">
                                        {['Option A', 'Option B', 'Option C', 'Option D'].map((opt) => (
                                            <label key={opt} className="flex items-center gap-3 p-3 rounded hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-200">
                                                <input type="radio" name={`q${i}`} className="w-4 h-4 text-blue-600" />
                                                <span className="text-gray-700">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-200">
                            <button className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors shadow-sm">
                                Submit Exam Answers
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
