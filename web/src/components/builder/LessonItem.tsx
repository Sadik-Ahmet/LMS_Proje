'use client';

import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { GripVertical, Video, FileText, Trash2, Edit2 } from 'lucide-react';
import { Lesson } from '@/types/course';

interface LessonItemProps {
    lesson: Lesson;
    index: number;
    onDelete: (id: number) => void;
    onEdit: (lesson: Lesson) => void;
}

export const LessonItem: React.FC<LessonItemProps> = ({ lesson, index, onDelete, onEdit }) => {
    return (
        <Draggable draggableId={`lesson-${lesson.id}`} index={index}>
            {(provided) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className="flex items-center gap-3 p-3 mb-2 bg-white border border-gray-200 rounded-md shadow-sm hover:border-blue-300 transition-colors"
                >
                    <div {...provided.dragHandleProps} className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                        <GripVertical size={16} />
                    </div>

                    <div className="text-gray-500">
                        {lesson.video_url ? <Video size={16} /> : <FileText size={16} />}
                    </div>

                    <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">{lesson.title}</h4>
                        {lesson.content && <p className="text-xs text-gray-500 truncate">{lesson.content.substring(0, 50)}</p>}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onEdit(lesson)}
                            className="p-1 text-gray-400 hover:text-blue-600 rounded-full hover:bg-blue-50"
                        >
                            <Edit2 size={14} />
                        </button>
                        <button
                            onClick={() => onDelete(lesson.id)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            )}
        </Draggable>
    );
};
