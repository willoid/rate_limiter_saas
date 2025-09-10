# Quick Start Guide - Running the Server

## The Issue
The server file (api.ts) is written in TypeScript and needs to be compiled or run with ts-node.

## Solution Options

### Option 1: Use ts-node (Simplest for Development)
```bash
# Install dependencies
npm install

# Install ts-node if not already installed
npm install --save-dev ts-node

# Run the server directly with TypeScript
npm run server:ts
```

### Option 2: Compile then Run
```bash
# Install dependencies
npm install

# Build the server
npm run build:server

# Then run the compiled JavaScript
node dist/server/api.js
```

### Option 3: Use Development Mode (Recommended)
```bash
# This runs both frontend and backend with auto-reload
npm run dev
```

## File Structure Required
Make sure your files are organized like this:
```
rate-limiter-saas/
├── src/
│   ├── server/
│   │   └── api.ts
│   ├── core/
│   │   ├── middleware/
│   │   │   └── rateLimiter.ts
│   │   └── config/
│   │       └── plans.ts
│   ├── services/
│   │   └── redis/
│   │       └── redisClient.ts
│   └── shared/
│       └── utils/
│           └── timeHelpers.ts
├── package.json
├── tsconfig.json
└── tsconfig.server.json
```

## Environment Setup
1. Make sure Redis is running:
```bash
redis-server
```

2. Create a .env file in the root:
```env
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3001
```

## Testing the API
Once the server is running, test it:
```bash
# Health check
curl http://localhost:3001/health

# Test rate limiting
curl -X POST http://localhost:3001/api/request \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: test-tenant" \
  -H "X-Plan-Type: starter" \
  -d '{"test": true}'
```

## Common Issues & Fixes

### "Cannot find module" Error
- Make sure all TypeScript files are in the correct paths
- Run `npm install` to ensure all dependencies are installed
- Use `npm run server:ts` instead of `npm run server`

### Redis Connection Error
- Ensure Redis is running: `redis-server`
- Check Redis connection settings in redisClient.ts
- Verify REDIS_HOST and REDIS_PORT in .env file

### TypeScript Compilation Error
- Run `npm install typescript ts-node --save-dev`
- Make sure tsconfig.json and tsconfig.server.json are present
- Clear any existing dist folder: `rm -rf dist`

## Development Workflow
1. Start Redis: `redis-server`
2. In one terminal: `npm run server:dev` (backend with auto-reload)
3. In another terminal: `npm start` (React frontend)
4. Or use `npm run dev` to run both concurrently

## Production Build
```bash
# Build everything
npm run build:server  # Build server
npm run build        # Build React app

# Run production server
NODE_ENV=production node dist/server/api.js
```