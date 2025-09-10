// Rate limit service for business logic
import redisClient from '../redis/redisClient';
import { PlanType, getPlanLimits, isUnlimitedPlan } from '../../core/config/plans';
import { getCurrentHourWindow, getSecondsUntilNextHour } from '../../shared/utils/timeHelpers';

export interface UsageStats {
    tenantId: string;
    planType: PlanType;
    currentUsage: number;
    limit: number;
    remaining: number;
    percentage: number;
    resetsIn: number;
    resetTime: Date;
    isNearLimit: boolean;
    isExceeded: boolean;
}

export class RateLimitService {
    /**
     * Get detailed usage statistics for a tenant
     */
    static async getUsageStats(tenantId: string, planType: PlanType): Promise<UsageStats> {
        const hourWindow = getCurrentHourWindow();
        const redisKey = `tenant:${tenantId}:requests:${hourWindow}`;

        const currentUsage = await redisClient.getCount(redisKey);
        const ttl = await redisClient.getTimeToLive(redisKey);
        const planLimits = getPlanLimits(planType);

        const resetsIn = ttl > 0 ? ttl : getSecondsUntilNextHour();
        const resetTime = new Date(Date.now() + resetsIn * 1000);

        const isUnlimited = isUnlimitedPlan(planType);
        const percentage = isUnlimited ? 0 : (currentUsage / planLimits.requestsPerHour) * 100;
        const remaining = Math.max(0, planLimits.requestsPerHour - currentUsage);

        return {
            tenantId,
            planType,
            currentUsage,
            limit: planLimits.requestsPerHour,
            remaining,
            percentage: Math.min(100, percentage),
            resetsIn,
            resetTime,
            isNearLimit: percentage >= 80,
            isExceeded: currentUsage >= planLimits.requestsPerHour
        };
    }

    /**
     * Reset rate limit counter for a tenant
     */
    static async resetCounter(tenantId: string, adminKey: string): Promise<void> {
        // Validate admin key (in production, use proper auth)
        if (adminKey !== process.env.ADMIN_KEY && adminKey !== 'admin-secret-key') {
            throw new Error('Unauthorized: Invalid admin key');
        }

        const hourWindow = getCurrentHourWindow();
        const redisKey = `tenant:${tenantId}:requests:${hourWindow}`;

        await redisClient.deleteKey(redisKey);
    }

    /**
     * Get usage statistics for multiple tenants
     */
    static async getMultiTenantStats(tenantIds: string[], planTypes: Record<string, PlanType>): Promise<UsageStats[]> {
        const stats = await Promise.all(
            tenantIds.map(id => this.getUsageStats(id, planTypes[id] || PlanType.STARTER))
        );
        return stats;
    }

    /**
     * Check if tenant should be warned about usage
     */
    static shouldWarnTenant(usage: number, limit: number): boolean {
        if (limit === Number.MAX_SAFE_INTEGER) return false;
        const percentage = (usage / limit) * 100;
        return percentage >= 80;
    }

    /**
     * Get recommended plan upgrade based on usage
     */
    static getRecommendedPlan(currentPlan: PlanType, averageUsage: number): PlanType | null {
        const currentLimit = getPlanLimits(currentPlan).requestsPerHour;

        if (currentPlan === PlanType.ENTERPRISE) {
            return null; // Already on highest plan
        }

        if (averageUsage > currentLimit * 0.8) {
            if (currentPlan === PlanType.STARTER) {
                return PlanType.PROFESSIONAL;
            } else if (currentPlan === PlanType.PROFESSIONAL) {
                return PlanType.ENTERPRISE;
            }
        }

        return null;
    }

    /**
     * Calculate cost savings/increase for plan change
     */
    static calculatePlanChangeCost(currentPlan: PlanType, newPlan: PlanType): number {
        const currentCost = getPlanLimits(currentPlan).costPerMonth;
        const newCost = getPlanLimits(newPlan).costPerMonth;
        return newCost - currentCost;
    }

    /**
     * Format rate limit message for API responses
     */
    static formatRateLimitMessage(stats: UsageStats): string {
        if (stats.isExceeded) {
            return `Rate limit exceeded. You've used ${stats.currentUsage}/${stats.limit} requests. Resets in ${Math.ceil(stats.resetsIn / 60)} minutes.`;
        }

        if (stats.isNearLimit) {
            return `Warning: You've used ${stats.percentage.toFixed(1)}% of your rate limit. ${stats.remaining} requests remaining.`;
        }

        return `${stats.remaining} requests remaining. Resets in ${Math.ceil(stats.resetsIn / 60)} minutes.`;
    }
}

export default RateLimitService;