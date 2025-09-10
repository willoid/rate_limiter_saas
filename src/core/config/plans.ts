// Plan configuration for multi-tenant rate limiting
export enum PlanType {
    STARTER = 'starter',
    PROFESSIONAL = 'professional',
    ENTERPRISE = 'enterprise'
}

export interface PlanLimits {
    requestsPerHour: number;
    burstAllowance: number;
    costPerMonth: number;
}

export const PLAN_LIMITS: Record<PlanType, PlanLimits> = {
    [PlanType.STARTER]: {
        requestsPerHour: 100,
        burstAllowance: 20,
        costPerMonth: 10
    },
    [PlanType.PROFESSIONAL]: {
        requestsPerHour: 1000,
        burstAllowance: 200,
        costPerMonth: 100
    },
    [PlanType.ENTERPRISE]: {
        requestsPerHour: Number.MAX_SAFE_INTEGER, // Unlimited
        burstAllowance: Number.MAX_SAFE_INTEGER,
        costPerMonth: 1000
    }
};

export const getPlanLimits = (planType: PlanType): PlanLimits => {
    return PLAN_LIMITS[planType];
};

export const isUnlimitedPlan = (planType: PlanType): boolean => {
    return planType === PlanType.ENTERPRISE;
};