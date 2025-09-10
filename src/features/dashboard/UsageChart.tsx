import React from 'react';
import { PlanType } from '../../core/config/plans';
import { useRateLimitDisplay } from '../../shared/hooks/useRateLimit';

interface UsageChartProps {
    tenantId: string;
    planType: PlanType;
    className?: string;
}

export const UsageChart: React.FC<UsageChartProps> = ({
                                                          tenantId,
                                                          planType,
                                                          className = ''
                                                      }) => {
    const {
        usage,
        limit,
        percentage,
        resetsIn,
        statusColor,
        statusText,
        formattedTime,
        formattedUsage,
        isLoading,
        error
    } = useRateLimitDisplay(tenantId, planType);

    // Handle loading state
    if (isLoading) {
        return (
            <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded mb-4"></div>
                    <div className="h-2 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
            </div>
        );
    }

    // Handle error state
    if (error) {
        return (
            <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
                <div className="text-center text-red-600">
                    <div className="text-lg font-semibold mb-2">Unable to load usage data</div>
                    <div className="text-sm text-gray-500">{error}</div>
                </div>
            </div>
        );
    }

    // Get color classes based on status
    const getStatusColors = (color: string) => {
        switch (color) {
            case 'green':
                return {
                    bg: 'bg-green-500',
                    text: 'text-green-700',
                    border: 'border-green-200',
                    bgLight: 'bg-green-50'
                };
            case 'yellow':
                return {
                    bg: 'bg-yellow-500',
                    text: 'text-yellow-700',
                    border: 'border-yellow-200',
                    bgLight: 'bg-yellow-50'
                };
            case 'orange':
                return {
                    bg: 'bg-orange-500',
                    text: 'text-orange-700',
                    border: 'border-orange-200',
                    bgLight: 'bg-orange-50'
                };
            case 'red':
                return {
                    bg: 'bg-red-500',
                    text: 'text-red-700',
                    border: 'border-red-200',
                    bgLight: 'bg-red-50'
                };
            default:
                return {
                    bg: 'bg-blue-500',
                    text: 'text-blue-700',
                    border: 'border-blue-200',
                    bgLight: 'bg-blue-50'
                };
        }
    };

    const colors = getStatusColors(statusColor);
    const isUnlimited = limit === Number.MAX_SAFE_INTEGER;
    const displayPercentage = isUnlimited ? 0 : Math.min(100, percentage);

    return (
        <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">API Usage</h3>
                    <p className="text-sm text-gray-500 capitalize">{planType} Plan</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${colors.bgLight} ${colors.text} ${colors.border} border`}>
                    {statusText}
                </div>
            </div>

            {/* Main Usage Display */}
            <div className="mb-6">
                <div className="flex justify-between items-baseline mb-2">
          <span className="text-2xl font-bold text-gray-900">
            {usage.toLocaleString()}
          </span>
                    <span className="text-sm text-gray-500">
            {isUnlimited ? 'Unlimited' : `of ${limit.toLocaleString()}`}
          </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                    <div
                        className={`h-3 rounded-full transition-all duration-500 ease-in-out ${colors.bg}`}
                        style={{ width: `${displayPercentage}%` }}
                    ></div>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                    <span>{displayPercentage.toFixed(1)}% used</span>
                    <span>Resets in {formattedTime}</span>
                </div>
            </div>

            {/* Usage Statistics Grid */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-1">Remaining</div>
                    <div className="text-lg font-semibold text-gray-900">
                        {isUnlimited ? '∞' : Math.max(0, limit - usage).toLocaleString()}
                    </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-1">Reset Time</div>
                    <div className="text-lg font-semibold text-gray-900">
                        {formattedTime}
                    </div>
                </div>
            </div>

            {/* Warning Message */}
            {percentage > 80 && !isUnlimited && (
                <div className={`mt-4 p-3 rounded-lg ${colors.bgLight} ${colors.border} border`}>
                    <div className={`text-sm ${colors.text}`}>
                        {percentage >= 95 ? (
                            <>
                                <strong>Critical:</strong> You're approaching your rate limit.
                                {usage >= limit ? ' Requests are now being blocked.' : ' Consider upgrading your plan.'}
                            </>
                        ) : (
                            <>
                                <strong>Warning:</strong> You've used {percentage.toFixed(1)}% of your hourly limit.
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Upgrade Suggestion */}
            {usage >= limit && planType !== PlanType.ENTERPRISE && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-sm text-blue-700">
                        <strong>Upgrade Available:</strong> Get {planType === PlanType.STARTER ? '10x more requests' : 'unlimited requests'} with {planType === PlanType.STARTER ? 'Professional' : 'Enterprise'} plan.
                    </div>
                </div>
            )}

            {/* Last Updated */}
            <div className="mt-4 text-xs text-gray-400 text-center">
                Last updated: {new Date().toLocaleTimeString()}
            </div>
        </div>
    );
};

export default UsageChart;