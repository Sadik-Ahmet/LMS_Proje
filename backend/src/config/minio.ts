import * as Minio from 'minio';
import dotenv from 'dotenv';

dotenv.config();

// MinIO Client Configuration
export const minioClient = new Minio.Client({
    endPoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT || '9000'),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

// Bucket names
export const BUCKETS = {
    COURSE_IMAGES: 'course-images',
    COURSE_CONTENT: 'course-content',
    PROFILE_IMAGES: 'profile-images',
    ASSIGNMENTS: 'assignments',
    PROCTORING: 'proctoring-evidence',
    OMR_SCANS: 'omr-scans',
};

// Initialize buckets
export async function initializeBuckets() {
    try {
        for (const bucketName of Object.values(BUCKETS)) {
            const exists = await minioClient.bucketExists(bucketName);
            if (!exists) {
                await minioClient.makeBucket(bucketName, 'us-east-1');
                console.log(`✅ MinIO bucket created: ${bucketName}`);

                // Set public policy for image buckets
                if (bucketName.includes('images')) {
                    const policy = {
                        Version: '2012-10-17',
                        Statement: [
                            {
                                Effect: 'Allow',
                                Principal: { AWS: ['*'] },
                                Action: ['s3:GetObject'],
                                Resource: [`arn:aws:s3:::${bucketName}/*`],
                            },
                        ],
                    };
                    await minioClient.setBucketPolicy(bucketName, JSON.stringify(policy));
                }
            }
        }
        console.log('✅ MinIO buckets initialized');
    } catch (error) {
        console.error('MinIO initialization error:', error);
    }
}

// Upload file to MinIO
export async function uploadFile(
    bucketName: string,
    fileName: string,
    fileBuffer: Buffer,
    contentType: string
): Promise<string> {
    try {
        await minioClient.putObject(bucketName, fileName, fileBuffer, fileBuffer.length, {
            'Content-Type': contentType,
        });

        // Return public URL
        const url = `http://${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || '9000'}/${bucketName}/${fileName}`;
        return url;
    } catch (error) {
        console.error('MinIO upload error:', error);
        throw new Error('Failed to upload file');
    }
}

// Delete file from MinIO
export async function deleteFile(bucketName: string, fileName: string): Promise<void> {
    try {
        await minioClient.removeObject(bucketName, fileName);
    } catch (error) {
        console.error('MinIO delete error:', error);
        throw new Error('Failed to delete file');
    }
}

// Get presigned URL (for private files)
export async function getPresignedUrl(bucketName: string, fileName: string, expiry = 3600): Promise<string> {
    try {
        return await minioClient.presignedGetObject(bucketName, fileName, expiry);
    } catch (error) {
        console.error('MinIO presigned URL error:', error);
        throw new Error('Failed to generate presigned URL');
    }
}
