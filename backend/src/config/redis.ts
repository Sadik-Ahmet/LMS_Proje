import { createClient, RedisClientType } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

// Redis Client Configuration
const redisConfig = {
    socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
    password: process.env.REDIS_PASSWORD || undefined,
    database: parseInt(process.env.REDIS_DB || '0'),
};

// Create Redis Client
export const redisClient: RedisClientType = createClient(redisConfig);

// Error handling
redisClient.on('error', (err) => {
    console.error('❌ Redis Client Error:', err);
});

redisClient.on('connect', () => {
    console.log('✅ Redis connected successfully');
});

redisClient.on('ready', () => {
    console.log('✅ Redis client ready');
});

// Connect to Redis
export const connectRedis = async (): Promise<void> => {
    try {
        await redisClient.connect();
    } catch (error) {
        console.error('❌ Redis connection failed:', error);
        throw error;
    }
};

// Disconnect from Redis
export const disconnectRedis = async (): Promise<void> => {
    await redisClient.quit();
    console.log('Redis client disconnected');
};

// Cache helper functions
export const cacheService = {
    async get(key: string): Promise<string | null> {
        return await redisClient.get(key);
    },

    async set(key: string, value: string, expiryInSeconds?: number): Promise<void> {
        if (expiryInSeconds) {
            await redisClient.setEx(key, expiryInSeconds, value);
        } else {
            await redisClient.set(key, value);
        }
    },

    async del(key: string): Promise<void> {
        await redisClient.del(key);
    },

    async exists(key: string): Promise<boolean> {
        const result = await redisClient.exists(key);
        return result === 1;
    },
};

export default redisClient;
