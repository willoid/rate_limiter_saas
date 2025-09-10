// Simplified API Tester Component
import React, { useState } from 'react';
import { PlanType } from '../../core/config/plans';

interface ApiTesterProps {
    tenantId: string;
    planType: PlanType;
    className?: string;
}

interface RequestLog {
    id: string;
    timestamp: Date;
    status: 'success' | 'rate_limited' | 'error';
    message: string;
    responseTime: number;
}

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const ApiTester: React.FC<ApiTesterProps> = ({
                                                        tenantId,
                                                        planType,
                                                        className = ''
                                                    }) => {
    const [requests, setRequests] = useState<RequestLog[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [burstCount, setBurstCount] = useState(5);

    // Send single request
    const sendRequest = async () => {
        setIsLoading(true);
        const startTime = Date.now();

        try {
            const response = await fetch(`${API_BASE}/api/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Tenant-Id': tenantId,
                    'X-Plan-Type': planType
                },
                body: JSON.stringify({
                    test: true,
                    timestamp: new Date().toISOString()
                })
            });

            const data = await response.json();
            const responseTime = Date.now() - startTime;

            const log: RequestLog = {
                id: `req_${Date.now()}`,
                timestamp: new Date(),
                status: response.status === 200 ? 'success' :
                    response.status === 429 ? 'rate_limited' : 'error',
                message: data.message || data.error || 'Unknown response',
                responseTime
            };

            setRequests(prev => [log, ...prev].slice(0, 20)); // Keep last 20
        } catch (error) {
            const log: RequestLog = {
                id: `req_${Date.now()}`,
                timestamp: new Date(),
                status: 'error',
                message: error instanceof Error ? error.message : 'Network error',
                responseTime: Date.now() - startTime
            };
            setRequests(prev => [log, ...prev].slice(0, 20));
        } finally {
            setIsLoading(false);
        }
    };

    // Send burst of requests
    const sendBurst = async () => {
        for (let i = 0; i < burstCount; i++) {
            await sendRequest();
            if (i < burstCount - 1) {
                await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
            }
        }
    };

    // Get statistics
    const stats = {
        total: requests.length,
        successful: requests.filter(r => r.status === 'success').length,
        rateLimited: requests.filter(r => r.status === 'rate_limited').length,
        errors: requests.filter(r => r.status === 'error').length,
        avgTime: requests.length > 0
            ? Math.round(requests.reduce((sum, r) => sum + r.responseTime, 0) / requests.length)
            : 0
    };

    return (
        <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">API Tester</h3>

            {/* Controls */}
            <div className="flex gap-3 mb-4">
                <button
                    onClick={sendRequest}
                    disabled={isLoading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    Send Request
                </button>

                <div className="flex items-center gap-2">
                    <button
                        onClick={sendBurst}
                        disabled={isLoading}
                        className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
                    >
                        Burst Test
                    </button>
                    <input
                        type="number"
                        value={burstCount}
                        onChange={(e) => setBurstCount(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-16 px-2 py-1 border rounded"
                        min="1"
                        max="20"
                    />
                </div>

                <button
                    onClick={() => setRequests([])}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                    Clear
                </button>
            </div>

            {/* Statistics */}
            {requests.length > 0 && (
                <div className="grid grid-cols-5 gap-2 mb-4 text-sm">
                    <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="text-gray-600">Total</div>
                        <div className="font-semibold">{stats.total}</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                        <div className="text-green-600">Success</div>
                        <div className="font-semibold text-green-900">{stats.successful}</div>
                    </div>
                    <div className="text-center p-2 bg-red-50 rounded">
                        <div className="text-red-600">Limited</div>
                        <div className="font-semibold text-red-900">{stats.rateLimited}</div>
                    </div>
                    <div className="text-center p-2 bg-orange-50 rounded">
                        <div className="text-orange-600">Errors</div>
                        <div className="font-semibold text-orange-900">{stats.errors}</div>
                    </div>
                    <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="text-blue-600">Avg Time</div>
                        <div className="font-semibold text-blue-900">{stats.avgTime}ms</div>
                    </div>
                </div>
            )}

            {/* Request Log */}
            <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Request Log</h4>
                {requests.length === 0 ? (
                    <p className="text-gray-500 text-sm">No requests yet. Click 'Send Request' to start testing.</p>
                ) : (
                    <div className="space-y-1 max-h-60 overflow-y-auto">
                        {requests.map((req) => (
                            <div
                                key={req.id}
                                className={`p-2 rounded text-sm flex justify-between items-center
                                    ${req.status === 'success' ? 'bg-green-50 text-green-900' :
                                    req.status === 'rate_limited' ? 'bg-red-50 text-red-900' :
                                        'bg-orange-50 text-orange-900'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">
                                        {req.status === 'success' ? '✅' :
                                            req.status === 'rate_limited' ? '🚫' : '⚠️'}
                                    </span>
                                    <span className="font-medium">
                                        {req.message}
                                    </span>
                                </div>
                                <div className="text-xs text-gray-600">
                                    {req.responseTime}ms | {req.timestamp.toLocaleTimeString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApiTester;