// Simplified Usage Display Component
import React from 'react';
import { PlanType } from '../../core/config/plans';
import { useRateLimitWarning, formatTimeRemaining } from '../../shared/hooks/useRateLimit';

interface UsageDisplayProps {
    tenantId: string;
    planType: PlanType;
    className?: string;
}

export const UsageDisplay: React.FC<UsageDisplayProps> = ({
                                                              tenantId,
                                                              planType,
                                                              className = ''
                                                          }) => {
    const {
        usage,
        limit,
        remaining,
        percentage,
        resetsIn,
        isLoading,
        error,
        isWarning,
        isCritical,
        isExceeded,
        refetch
    } = useRateLimitWarning(tenantId, planType);

    const isUnlimited = limit === Number.MAX_SAFE_INTEGER;

    // Get status color
    const getStatusColor = () => {
        if (isExceeded) return 'red';
        if (isCritical) return 'orange';
        if (isWarning) return 'yellow';
        return 'green';
    };

    const statusColor = getStatusColor();

    if (isLoading) {
        return (
            <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
                <div className="text-red-600">
                    <p className="font-semibold">Error loading usage data</p>
                    <p className="text-sm mt-1">{error}</p>
                    <button
                        onClick={refetch}
                        className="mt-2 text-blue-600 hover:underline text-sm"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">API Usage</h3>
                <span className={`px-2 py-1 rounded text-xs font-medium capitalize
                    ${statusColor === 'green' ? 'bg-green-100 text-green-800' :
                    statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                        statusColor === 'orange' ? 'bg-orange-100 text-orange-800' :
                            'bg-red-100 text-red-800'}`}>
                    {planType} Plan
                </span>
            </div>

            {/* Usage Stats */}
            <div className="space-y-3">
                <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Usage</span>
                        <span>{usage} / {isUnlimited ? '∞' : limit}</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className={`h-2 rounded-full transition-all duration-300
                                ${statusColor === 'green' ? 'bg-green-500' :
                                statusColor === 'yellow' ? 'bg-yellow-500' :
                                    statusColor === 'orange' ? 'bg-orange-500' :
                                        'bg-red-500'}`}
                            style={{ width: `${Math.min(100, percentage)}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>{percentage.toFixed(1)}% used</span>
                        <span>{remaining} remaining</span>
                    </div>
                </div>

                {/* Reset Timer */}
                <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm text-gray-600">Resets in</span>
                    <span className="text-sm font-medium">{formatTimeRemaining(resetsIn)}</span>
                </div>
            </div>

            {/* Warning Messages */}
            {isExceeded && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                    <strong>Rate limit exceeded!</strong> Requests are being blocked.
                </div>
            )}
            {isCritical && !isExceeded && (
                <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded text-sm text-orange-700">
                    <strong>Critical:</strong> You're very close to your rate limit.
                </div>
            )}
            {isWarning && !isCritical && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
                    <strong>Warning:</strong> High usage detected.
                </div>
            )}

            {/* Upgrade Suggestion */}
            {isWarning && planType !== PlanType.ENTERPRISE && (
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                    💡 Upgrade to {planType === PlanType.STARTER ? 'Professional' : 'Enterprise'} for more requests
                </div>
            )}
        </div>
    );
};

export default UsageDisplay;