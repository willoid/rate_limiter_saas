// Express API server for rate limiting
import express, { Request, Response } from 'express';
import cors from 'cors';
import { checkRateLimit, getUsageStats } from '../core/middleware/rateLimiter';
import { PlanType } from '../core/config/plans';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', async (_req: Request, res: Response) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

// Main API endpoint with rate limiting
app.post('/api/request', async (req: Request, res: Response): Promise<Response> => {
    try {
        const tenantId = req.headers['x-tenant-id'] as string || 'default-tenant';
        const planType = (req.headers['x-plan-type'] as PlanType) || PlanType.STARTER;

        // Check rate limit
        const rateLimitResult = await checkRateLimit(tenantId, planType);

        // Set rate limit headers
        res.set({
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': new Date(Date.now() + rateLimitResult.resetsIn * 1000).toISOString()
        });

        // Handle rate limit exceeded
        if (!rateLimitResult.allowed) {
            return res.status(429).json({
                success: false,
                error: 'Rate limit exceeded',
                message: rateLimitResult.message,
                details: {
                    count: rateLimitResult.count,
                    limit: rateLimitResult.limit,
                    remaining: 0,
                    resetsIn: rateLimitResult.resetsIn
                }
            });
        }

        // Process successful request
        return res.json({
            success: true,
            message: 'Request processed successfully',
            timestamp: new Date().toISOString(),
            data: {
                requestId: `req_${Date.now()}`,
                tenantId,
                planType
            },
            rateLimit: {
                count: rateLimitResult.count,
                limit: rateLimitResult.limit,
                remaining: rateLimitResult.remaining,
                resetsIn: rateLimitResult.resetsIn
            }
        });

    } catch (error) {
        console.error('Error processing request:', error);
        return res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Get usage statistics
app.post('/api/usage', async (req: Request, res: Response): Promise<Response> => {
    try {
        const { tenantId, planType } = req.body;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                error: 'tenantId is required'
            });
        }

        const stats = await getUsageStats(tenantId, planType || PlanType.STARTER);

        return res.json({
            success: true,
            tenantId,
            planType: planType || PlanType.STARTER,
            currentUsage: stats.currentHourUsage,
            limit: stats.limit,
            remaining: stats.remaining,
            utilizationPercent: stats.utilizationPercentage,
            resetsAt: stats.resetTime.toISOString(),
            resetsIn: stats.resetsIn
        });

    } catch (error) {
        console.error('Error getting usage stats:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to get usage statistics'
        });
    }
});

// Get available plans
app.get('/api/plans', (_req: Request, res: Response) => {
    const plans = [
        { type: 'starter', requestsPerHour: 100, costPerMonth: 10 },
        { type: 'professional', requestsPerHour: 1000, costPerMonth: 100 },
        { type: 'enterprise', requestsPerHour: 'unlimited', costPerMonth: 1000 }
    ];

    res.json({
        success: true,
        plans
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Rate Limiter API running on http://localhost:${PORT}`);
    console.log(`📊 Endpoints:`);
    console.log(`   POST /api/request - Test rate limiting`);
    console.log(`   POST /api/usage - Get usage stats`);
    console.log(`   GET  /api/plans - Get available plans`);
    console.log(`   GET  /health - Health check`);
});

export default app;