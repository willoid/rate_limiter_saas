// Core rate limiting logic using Redis
import redisClient from '../../services/redis/redisClient';
import { PlanType, getPlanLimits, isUnlimitedPlan } from '../config/plans';

export interface RateLimitResult {
    allowed: boolean;
    count: number;
    limit: number;
    remaining: number;
    resetsIn: number;
    planType: PlanType;
    message?: string;
}

// Main rate limit check function
export async function checkRateLimit(
    tenantId: string,
    planType: PlanType
): Promise<RateLimitResult> {
    try {
        // Get current hour window
        const currentHour = new Date().toISOString().slice(0, 13);
        const redisKey = `tenant:${tenantId}:requests:${currentHour}`;

        // Get plan limits
        const planLimits = getPlanLimits(planType);

        // Check if unlimited plan
        if (isUnlimitedPlan(planType)) {
            return {
                allowed: true,
                count: 0,
                limit: planLimits.requestsPerHour,
                remaining: planLimits.requestsPerHour,
                resetsIn: 3600,
                planType
            };
        }

        // Increment counter atomically
        const currentCount = await redisClient.incrementCounter(redisKey);

        // Set expiry on first request of the hour
        if (currentCount === 1) {
            await redisClient.setExpiry(redisKey, 3600);
        }

        // Get TTL for reset time
        let resetsIn = await redisClient.getTimeToLive(redisKey);
        if (resetsIn < 0) {
            resetsIn = 3600;
        }

        const allowed = currentCount <= planLimits.requestsPerHour;
        const remaining = Math.max(0, planLimits.requestsPerHour - currentCount);

        return {
            allowed,
            count: currentCount,
            limit: planLimits.requestsPerHour,
            remaining,
            resetsIn,
            planType,
            message: allowed ? undefined : `Rate limit exceeded. ${currentCount}/${planLimits.requestsPerHour} requests used.`
        };

    } catch (error) {
        console.error(`Rate limit check failed for tenant ${tenantId}:`, error);
        // Fail open for availability
        return {
            allowed: true,
            count: 0,
            limit: getPlanLimits(planType).requestsPerHour,
            remaining: getPlanLimits(planType).requestsPerHour,
            resetsIn: 3600,
            planType
        };
    }
}

// Get current usage statistics
export async function getUsageStats(tenantId: string, planType: PlanType) {
    try {
        const currentHour = new Date().toISOString().slice(0, 13);
        const redisKey = `tenant:${tenantId}:requests:${currentHour}`;

        const currentCount = await redisClient.getCount(redisKey);
        const ttl = await redisClient.getTimeToLive(redisKey);
        const planLimits = getPlanLimits(planType);

        const resetTime = new Date();
        resetTime.setSeconds(resetTime.getSeconds() + (ttl > 0 ? ttl : 3600));

        return {
            currentHourUsage: currentCount,
            limit: planLimits.requestsPerHour,
            remaining: Math.max(0, planLimits.requestsPerHour - currentCount),
            utilizationPercentage: isUnlimitedPlan(planType) ? 0 : (currentCount / planLimits.requestsPerHour) * 100,
            resetTime,
            resetsIn: ttl > 0 ? ttl : 3600
        };
    } catch (error) {
        console.error('Error getting usage stats:', error);
        throw error;
    }
}

// Express middleware wrapper
export function rateLimitMiddleware() {
    return async (req: any, res: any, next: any) => {
        try {
            const tenantId = req.headers['x-tenant-id'] || 'default-tenant';
            const planType = req.headers['x-plan-type'] || PlanType.STARTER;

            if (!tenantId) {
                return res.status(400).json({
                    error: 'Missing tenant ID',
                    code: 'MISSING_TENANT_ID'
                });
            }

            const rateLimitResult = await checkRateLimit(tenantId as string, planType as PlanType);

            // Add rate limit headers
            res.set({
                'X-RateLimit-Limit': rateLimitResult.limit.toString(),
                'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
                'X-RateLimit-Reset': new Date(Date.now() + (rateLimitResult.resetsIn * 1000)).toISOString()
            });

            if (!rateLimitResult.allowed) {
                return res.status(429).json({
                    error: 'Rate limit exceeded',
                    code: 'RATE_LIMIT_EXCEEDED',
                    details: rateLimitResult
                });
            }

            req.rateLimit = rateLimitResult;
            next();
        } catch (error) {
            console.error('Rate limit middleware error:', error);
            next(); // Fail open
        }
    };
}