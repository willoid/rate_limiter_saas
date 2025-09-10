// React hook for rate limit data
import { useState, useEffect, useCallback } from 'react';
import { PlanType } from '../../core/config/plans';

interface RateLimitData {
    usage: number;
    limit: number;
    remaining: number;
    percentage: number;
    resetsIn: number;
    isLoading: boolean;
    error: string | null;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function useRateLimit(tenantId: string, planType: PlanType) {
    const [data, setData] = useState<RateLimitData>({
        usage: 0,
        limit: 100,
        remaining: 100,
        percentage: 0,
        resetsIn: 3600,
        isLoading: true,
        error: null
    });

    const fetchUsage = useCallback(async () => {
        if (!tenantId) {
            setData(prev => ({ ...prev, error: 'Tenant ID required', isLoading: false }));
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/api/usage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ tenantId, planType })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            setData({
                usage: result.currentUsage,
                limit: result.limit,
                remaining: result.remaining,
                percentage: Math.min(100, result.utilizationPercent),
                resetsIn: result.resetsIn,
                isLoading: false,
                error: null
            });
        } catch (err) {
            setData(prev => ({
                ...prev,
                isLoading: false,
                error: err instanceof Error ? err.message : 'Failed to fetch usage'
            }));
        }
    }, [tenantId, planType]);

    // Initial fetch and periodic refresh
    useEffect(() => {
        fetchUsage();
        const interval = setInterval(fetchUsage, 5000); // Refresh every 5 seconds
        return () => clearInterval(interval);
    }, [fetchUsage]);

    // Countdown timer for resetsIn
    useEffect(() => {
        const timer = setInterval(() => {
            setData(prev => ({
                ...prev,
                resetsIn: Math.max(0, prev.resetsIn - 1)
            }));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return { ...data, refetch: fetchUsage };
}

// Helper hook for warning states
export function useRateLimitWarning(tenantId: string, planType: PlanType) {
    const data = useRateLimit(tenantId, planType);

    return {
        ...data,
        isWarning: data.percentage >= 80,
        isCritical: data.percentage >= 95,
        isExceeded: data.usage >= data.limit
    };
}

// Format time remaining
export function formatTimeRemaining(seconds: number): string {
    if (seconds <= 0) return 'Resetting...';
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.ceil(seconds / 60)}m`;
    return `${Math.ceil(seconds / 3600)}h`;
}