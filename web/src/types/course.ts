export interface Lesson {
    id: number;
    module_id: number;
    title: string;
    content?: string;
    video_url?: string;
    order_index: number;
}

export interface Module {
    id: number;
    course_id: number;
    title: string;
    description?: string;
    order_index: number;
    lessons?: Lesson[];
}

export interface Course {
    id: number;
    title: string;
    code: string;
    description?: string;
    modules?: Module[];
}
