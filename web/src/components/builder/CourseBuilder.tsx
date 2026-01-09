'use client';

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { Module, Lesson } from '@/types/course';
import { ModuleItem } from './ModuleItem';
import api from '@/lib/api';

interface CourseBuilderProps {
    courseId: number;
    initialModules: Module[];
}

export const CourseBuilder: React.FC<CourseBuilderProps> = ({ courseId, initialModules }) => {
    const [modules, setModules] = useState<Module[]>(initialModules);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchModules = async () => {
            if (initialModules.length > 0) return;
            setLoading(true);
            try {
                const res = await api.get(`/courses/${courseId}/modules`);
                setModules(res.data.modules || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchModules();
    }, [courseId, initialModules.length]);

    if (loading) return <div className="p-6 text-center">Loading course content...</div>;

    // --- Drag & Drop Handler ---
    const onDragEnd = async (result: DropResult) => {
        const { destination, source, draggableId, type } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        // Reordering Modules
        if (type === 'module') {
            const newModules = Array.from(modules);
            const [reorderedModule] = newModules.splice(source.index, 1);
            newModules.splice(destination.index, 0, reorderedModule);

            setModules(newModules);

            // API sync
            try {
                await api.put(`/courses/${courseId}/modules/reorder`, {
                    moduleIds: newModules.map(m => m.id)
                });
            } catch (err) {
                console.error('Failed to reorder modules', err);
            }
        }

        // Reordering Lessons
        if (type === 'lesson') {
            const sourceModuleIndex = modules.findIndex(m => `module-${m.id}` === source.droppableId);
            const destModuleIndex = modules.findIndex(m => `module-${m.id}` === destination.droppableId);

            const newModules = [...modules];
            const sourceModule = newModules[sourceModuleIndex];
            const destModule = newModules[destModuleIndex];

            // Safe check
            if (!sourceModule.lessons) sourceModule.lessons = [];
            if (!destModule.lessons) destModule.lessons = [];

            // Moving within same module
            if (sourceModuleIndex === destModuleIndex) {
                const newLessons = Array.from(sourceModule.lessons);
                const [movedLesson] = newLessons.splice(source.index, 1);
                newLessons.splice(destination.index, 0, movedLesson);

                newModules[sourceModuleIndex] = { ...sourceModule, lessons: newLessons };
                setModules(newModules);

                // API Sync
                try {
                    await api.put(`/modules/${sourceModule.id}/lessons/reorder`, {
                        lessonIds: newLessons.map(l => l.id)
                    });
                } catch (err) { console.error(err); }

            } else {
                return;
            }
        }
    };

    // --- Handlers (Mocked/Alerts for now, ideally Modal) ---
    const handleAddModule = async () => {
        const title = prompt("Module Title:");
        if (!title) return;
        try {
            const res = await api.post(`/courses/${courseId}/modules`, {
                title, description: ''
            });
            setModules([...modules, { ...res.data.module, lessons: [] }]);
        } catch (err) { alert('Failed to add module'); }
    };

    const handleDeleteModule = async (id: number) => {
        if (!confirm('Delete module?')) return;
        try {
            await api.delete(`/modules/${id}`);
            setModules(modules.filter(m => m.id !== id));
        } catch (err) { alert('Failed'); }
    };

    const handleEditModule = (m: Module) => {
        const newTitle = prompt("New Title:", m.title);
        if (!newTitle) return;
        // Implement update
    };

    const handleAddLesson = async (moduleId: number) => {
        const title = prompt("Lesson Title:");
        if (!title) return;
        try {
            const res = await api.post(`/modules/${moduleId}/lessons`, {
                title, content: 'New Content', videoUrl: ''
            });

            const newModules = modules.map(m => {
                if (m.id === moduleId) {
                    return { ...m, lessons: [...(m.lessons || []), res.data.lesson] };
                }
                return m;
            });
            setModules(newModules);
        } catch (err) { alert('Failed'); }
    };

    const handleDeleteLesson = async (id: number) => {
        if (!confirm('Delete lesson?')) return;
        try {
            await api.delete(`/lessons/${id}`);
            // Update state
            const newModules = modules.map(m => ({
                ...m,
                lessons: m.lessons?.filter(l => l.id !== id)
            }));
            setModules(newModules);
        } catch (err) { alert('Failed'); }
    };

    const handleEditLesson = (l: Lesson) => {
        // Open modal
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Course Content</h1>
                <button
                    onClick={handleAddModule}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                >
                    <Plus size={20} />
                    Add Module
                </button>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="course-modules" type="module">
                    {(provided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-4">
                            {modules.map((module, index) => (
                                <ModuleItem
                                    key={module.id}
                                    module={module}
                                    index={index}
                                    onDeleteModule={handleDeleteModule}
                                    onEditModule={handleEditModule}
                                    onAddLesson={handleAddLesson}
                                    onDeleteLesson={handleDeleteLesson}
                                    onEditLesson={handleEditLesson}
                                />
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    );
};
