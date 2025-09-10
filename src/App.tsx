// Main App Component
import React, { useState } from 'react';
import { TenantProvider, useTenant, SAMPLE_TENANTS } from './core/context/TenantContext';
import { UsageDisplay } from './features/dashboard/UsageDisplay';
import { ApiTester } from './features/api-tester/ApiTester';
import { PlanType } from './core/config/plans';
import './App.css';

function AppContent() {
    const { currentTenant, setCurrentTenant, updatePlanType } = useTenant();
    const [activeTab, setActiveTab] = useState<'dashboard' | 'tester'>('dashboard');

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                🚀 Redis Rate Limiter
                            </h1>
                            <p className="text-sm text-gray-600">
                                Multi-tenant API rate limiting with Redis
                            </p>
                        </div>

                        {/* Tenant Selector */}
                        <div className="flex items-center gap-4">
                            <select
                                value={currentTenant.id}
                                onChange={(e) => {
                                    const tenant = SAMPLE_TENANTS.find(t => t.id === e.target.value);
                                    if (tenant) setCurrentTenant(tenant);
                                }}
                                className="px-3 py-2 border rounded-lg"
                            >
                                {SAMPLE_TENANTS.map(tenant => (
                                    <option key={tenant.id} value={tenant.id}>
                                        {tenant.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={currentTenant.planType}
                                onChange={(e) => updatePlanType(e.target.value as PlanType)}
                                className="px-3 py-2 border rounded-lg"
                            >
                                <option value={PlanType.STARTER}>Starter (100/hr)</option>
                                <option value={PlanType.PROFESSIONAL}>Professional (1000/hr)</option>
                                <option value={PlanType.ENTERPRISE}>Enterprise (Unlimited)</option>
                            </select>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`px-4 py-2 rounded-t-lg font-medium ${
                            activeTab === 'dashboard'
                                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        📊 Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('tester')}
                        className={`px-4 py-2 rounded-t-lg font-medium ${
                            activeTab === 'tester'
                                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                        🧪 API Tester
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 pb-8">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    {/* Current Tenant Info */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Current Tenant: {currentTenant.name}
                                </h2>
                                <p className="text-sm text-gray-600">
                                    ID: {currentTenant.id} | Plan: {currentTenant.planType}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">
                                    {currentTenant.planType === PlanType.STARTER && '100 requests/hour'}
                                    {currentTenant.planType === PlanType.PROFESSIONAL && '1,000 requests/hour'}
                                    {currentTenant.planType === PlanType.ENTERPRISE && 'Unlimited requests'}
                                </p>
                                <p className="text-sm text-gray-500">
                                    ${currentTenant.planType === PlanType.STARTER ? '10' :
                                    currentTenant.planType === PlanType.PROFESSIONAL ? '100' : '1000'}/month
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'dashboard' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <UsageDisplay
                                tenantId={currentTenant.id}
                                planType={currentTenant.planType}
                            />

                            {/* Plan Features */}
                            <div className="bg-gray-50 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                    Plan Features
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Rate Limit</span>
                                        <span className="text-sm font-medium">
                                            {currentTenant.planType === PlanType.ENTERPRISE
                                                ? 'Unlimited'
                                                : currentTenant.planType === PlanType.PROFESSIONAL
                                                    ? '1,000/hour'
                                                    : '100/hour'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Burst Allowance</span>
                                        <span className="text-sm font-medium">
                                            {currentTenant.planType === PlanType.ENTERPRISE
                                                ? 'Unlimited'
                                                : currentTenant.planType === PlanType.PROFESSIONAL
                                                    ? '200 extra'
                                                    : '20 extra'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Support</span>
                                        <span className="text-sm font-medium">
                                            {currentTenant.planType === PlanType.ENTERPRISE
                                                ? 'Priority'
                                                : currentTenant.planType === PlanType.PROFESSIONAL
                                                    ? 'Standard'
                                                    : 'Community'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">SLA</span>
                                        <span className="text-sm font-medium">
                                            {currentTenant.planType === PlanType.ENTERPRISE
                                                ? '99.99%'
                                                : currentTenant.planType === PlanType.PROFESSIONAL
                                                    ? '99.9%'
                                                    : '99%'}
                                        </span>
                                    </div>
                                </div>

                                {currentTenant.planType !== PlanType.ENTERPRISE && (
                                    <div className="mt-6 pt-4 border-t">
                                        <button className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                                            Upgrade to {currentTenant.planType === PlanType.STARTER
                                            ? 'Professional'
                                            : 'Enterprise'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <ApiTester
                            tenantId={currentTenant.id}
                            planType={currentTenant.planType}
                        />
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="mt-12 py-6 border-t bg-white">
                <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-600">
                    <p>Redis-Powered Rate Limiter | Built with React, TypeScript & Node.js</p>
                    <p className="mt-1">© 2024 - Demonstrating scalable API rate limiting</p>
                </div>
            </footer>
        </div>
    );
}

function App() {
    return (
        <TenantProvider>
            <AppContent />
        </TenantProvider>
    );
}

export default App;