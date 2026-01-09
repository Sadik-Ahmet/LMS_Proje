'use client';

import React from 'react';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { GripVertical, Trash2, Edit2, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { Module, Lesson } from '@/types/course';
import { LessonItem } from './LessonItem';

interface ModuleItemProps {
    module: Module;
    index: number;
    onDeleteModule: (id: number) => void;
    onEditModule: (module: Module) => void;
    onAddLesson: (moduleId: number) => void;
    onDeleteLesson: (id: number) => void;
    onEditLesson: (lesson: Lesson) => void;
}

export const ModuleItem: React.FC<ModuleItemProps> = ({
    module,
    index,
    onDeleteModule,
    onEditModule,
    onAddLesson,
    onDeleteLesson,
    onEditLesson
}) => {
    const [isExpanded, setIsExpanded] = React.useState(true);

    return (
        <Draggable draggableId={`module-${module.id}`} index={index}>
            {(provided) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className="mb-6 bg-gray-50 border border-gray-200 rounded-lg shadow-sm"
                >
                    {/* Module Header */}
                    <div className="flex items-center gap-3 p-4 bg-white border-b border-gray-200 rounded-t-lg">
                        <div {...provided.dragHandleProps} className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                            <GripVertical size={20} />
                        </div>

                        <button onClick={() => setIsExpanded(!isExpanded)} className="text-gray-500 hover:text-gray-800">
                            {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                        </button>

                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-800">{module.title}</h3>
                            {module.description && <p className="text-sm text-gray-500">{module.description}</p>}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => onAddLesson(module.id)}
                                className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100"
                            >
                                <Plus size={16} />
                                Add Lesson
                            </button>
                            <button onClick={() => onEditModule(module)} className="p-2 text-gray-400 hover:text-blue-600">
                                <Edit2 size={16} />
                            </button>
                            <button onClick={() => onDeleteModule(module.id)} className="p-2 text-gray-400 hover:text-red-600">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Lessons List */}
                    {isExpanded && (
                        <Droppable droppableId={`module-${module.id}`} type="lesson">
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`p-4 min-h-[50px] transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50' : ''
                                        }`}
                                >
                                    {module.lessons && module.lessons.length > 0 ? (
                                        module.lessons.map((lesson, idx) => (
                                            <LessonItem
                                                key={lesson.id}
                                                lesson={lesson}
                                                index={idx}
                                                onDelete={onDeleteLesson}
                                                onEdit={onEditLesson}
                                            />
                                        ))
                                    ) : (
                                        <div className="text-sm text-center text-gray-400 py-4 border-2 border-dashed border-gray-200 rounded-md">
                                            No lessons yet. Drag here or add new.
                                        </div>
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    )}
                </div>
            )}
        </Draggable>
    );
};
