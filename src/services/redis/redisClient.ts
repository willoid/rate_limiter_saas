// Redis client for rate limiting operations
import Redis from 'ioredis';

class RedisService {
    public client: Redis;
    private static instance: RedisService;

    constructor() {
        this.client = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            password: process.env.REDIS_PASSWORD,
            db: parseInt(process.env.REDIS_DB || '0'),
            retryStrategy: (times) => {
                const delay = Math.min(times * 100, 2000);
                return delay;
            },
            maxRetriesPerRequest: 3,
            lazyConnect: true,
        });

        // Connection event handlers
        this.client.on('connect', () => {
            console.log('✅ Redis connected successfully');
        });

        this.client.on('error', (error) => {
            console.error('❌ Redis connection error:', error);
        });
    }

    // Singleton pattern
    public static getInstance(): RedisService {
        if (!RedisService.instance) {
            RedisService.instance = new RedisService();
        }
        return RedisService.instance;
    }

    // Core methods for rate limiting
    async incrementCounter(key: string): Promise<number> {
        try {
            return await this.client.incr(key);
        } catch (error) {
            console.error(`Error incrementing counter for key ${key}:`, error);
            throw new Error('Failed to increment counter');
        }
    }

    async getCount(key: string): Promise<number> {
        try {
            const count = await this.client.get(key);
            return count ? parseInt(count, 10) : 0;
        } catch (error) {
            console.error(`Error getting count for key ${key}:`, error);
            return 0;
        }
    }

    async setExpiry(key: string, seconds: number): Promise<void> {
        try {
            await this.client.expire(key, seconds);
        } catch (error) {
            console.error(`Error setting expiry for key ${key}:`, error);
        }
    }

    async getTimeToLive(key: string): Promise<number> {
        try {
            return await this.client.ttl(key);
        } catch (error) {
            console.error(`Error getting TTL for key ${key}:`, error);
            return -1;
        }
    }

    async deleteKey(key: string): Promise<void> {
        try {
            await this.client.del(key);
        } catch (error) {
            console.error(`Error deleting key ${key}:`, error);
        }
    }

    async ping(): Promise<boolean> {
        try {
            const result = await this.client.ping();
            return result === 'PONG';
        } catch (error) {
            console.error('Redis ping failed:', error);
            return false;
        }
    }

    async disconnect(): Promise<void> {
        try {
            await this.client.quit();
            console.log('Redis connection closed gracefully');
        } catch (error) {
            console.error('Error closing Redis connection:', error);
        }
    }
}

// Export singleton instance
export default RedisService.getInstance();