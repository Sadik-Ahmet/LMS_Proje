'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function DashboardPage() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        // Redirect based on role
        if (user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'instructor') {
            router.push('/admin');
        } else {
            // Students go to student portal
            router.push('/student');
        }
    }, [isAuthenticated, user, router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-gray-500">Redirecting...</div>
        </div>
    );
}
