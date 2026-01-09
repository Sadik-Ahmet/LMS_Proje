import { CourseBuilder } from '@/components/builder/CourseBuilder';
import { Module } from '@/types/course';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

async function getCourseModules(courseId: string) {
    // In a real app we'd fetch from API server-side
    // or use a utility that calls the DB directly if we are in a monorepo setup (but we are separate apps)
    // So we call the backend API

    // Note: Cookies are needed for auth if the endpoint is protected.
    // Since we are Server Side, we need to forward cookies or use a service token.
    // For simplicity MVP, let's fetch client side or just pass partial data and let client fetch.
    // But CourseBuilder expects initialModules.

    // Alternative: Fetch on client in CourseBuilder if initialModules is empty.
    // Let's try to fetch here if possible.

    try {
        const res = await fetch(`http://localhost:5000/api/v1/courses/${courseId}`, {
            cache: 'no-store'
        });
        if (!res.ok) return [];

        const data = await res.json();
        // Only returns course info. We need specific endpoint for modules?
        // Our getCourseById returns modules_count but not the modules list deep.
        // We might need a `GET /courses/:id/modules` endpoint.
        // My Course Controller doesn't seem to have `getCourseModules`.
        // It has `getCourseById`.

        // I should add `GET /courses/:id/modules` to ModuleController or use client-side fetch.
        // Let's rely on client-side fetch for now to avoid blocking on missing endpoint, 
        // OR update ModuleController.
        // ModuleController creation step didn't include GET modules.
        // Actually `getCourseById` could include modules if we want.

        // PROPOSAL: I'll update CourseBuilder to fetch modules on mount if initialModules is empty.
        return [];
    } catch (error) {
        return [];
    }
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function CourseBuilderPage({ params }: PageProps) {
    const { id } = await params;

    // We will let the client component fetch the data effectively, 
    // or we can implement the GET endpoint.
    // Given user wants "Drag & Drop", the UI is the key.
    // I will make CourseBuilder fetch data inside use effect if modules are empty.

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <CourseBuilder courseId={parseInt(id)} initialModules={[]} />
        </div>
    );
}
