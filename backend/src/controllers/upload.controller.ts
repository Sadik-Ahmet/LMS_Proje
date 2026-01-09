import { Request, Response } from 'express';
import { uploadFile, BUCKETS, deleteFile } from '../config/minio';
import { randomUUID } from 'crypto';
import path from 'path';

/**
 * Upload course cover image
 * POST /api/v1/upload/course-image
 */
export const uploadCourseImage = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const file = req.file;
        const fileExtension = path.extname(file.originalname);
        const fileName = `${randomUUID()}${fileExtension}`;

        const url = await uploadFile(
            BUCKETS.COURSE_IMAGES,
            fileName,
            file.buffer,
            file.mimetype
        );

        res.json({
            message: 'Image uploaded successfully',
            url,
            fileName,
        });
    } catch (error) {
        console.error('Upload course image error:', error);
        res.status(500).json({ error: 'Failed to upload image' });
    }
};

/**
 * Upload profile image
 * POST /api/v1/upload/profile-image
 */
export const uploadProfileImage = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const userId = (req.user as any)?.id;
        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const file = req.file;
        const fileExtension = path.extname(file.originalname);
        const fileName = `${userId}-${randomUUID()}${fileExtension}`;

        const url = await uploadFile(
            BUCKETS.PROFILE_IMAGES,
            fileName,
            file.buffer,
            file.mimetype
        );

        res.json({
            message: 'Profile image uploaded successfully',
            url,
            fileName,
        });
    } catch (error) {
        console.error('Upload profile image error:', error);
        res.status(500).json({ error: 'Failed to upload profile image' });
    }
};

/**
 * Upload course content (PDF, video, etc.)
 * POST /api/v1/upload/course-content
 */
export const uploadCourseContent = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const file = req.file;
        const fileExtension = path.extname(file.originalname);
        const fileName = `${randomUUID()}${fileExtension}`;

        const url = await uploadFile(
            BUCKETS.COURSE_CONTENT,
            fileName,
            file.buffer,
            file.mimetype
        );

        res.json({
            message: 'Content uploaded successfully',
            url,
            fileName,
            size: file.size,
            mimeType: file.mimetype,
        });
    } catch (error) {
        console.error('Upload course content error:', error);
        res.status(500).json({ error: 'Failed to upload content' });
    }
};

/**
 * Delete file
 * DELETE /api/v1/upload/:bucket/:fileName
 */
export const deleteUploadedFile = async (req: Request, res: Response): Promise<void> => {
    try {
        const { bucket, fileName } = req.params;

        // Validate bucket
        if (!Object.values(BUCKETS).includes(bucket)) {
            res.status(400).json({ error: 'Invalid bucket' });
            return;
        }

        await deleteFile(bucket, fileName);

        res.json({
            message: 'File deleted successfully',
        });
    } catch (error) {
        console.error('Delete file error:', error);
        res.status(500).json({ error: 'Failed to delete file' });
    }
};

/**
 * Upload proctoring evidence (Webcam/Screen shot)
 * POST /api/v1/upload/proctoring
 */
export const uploadProctoringEvidence = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const { examAttemptId, type } = req.body; // type: 'webcam' | 'screen'

        if (!examAttemptId) {
            res.status(400).json({ error: 'Exam attempt ID is required' });
            return;
        }

        const file = req.file;
        const fileExtension = path.extname(file.originalname);
        const fileName = `${examAttemptId}-${type || 'unknown'}-${Date.now()}${fileExtension}`;

        const url = await uploadFile(
            BUCKETS.PROCTORING,
            fileName,
            file.buffer,
            file.mimetype
        );

        res.json({
            message: 'Evidence uploaded successfully',
            url,
            fileName,
        });
    } catch (error) {
        console.error('Upload proctoring evidence error:', error);
        res.status(500).json({ error: 'Failed to upload evidence' });
    }
};
