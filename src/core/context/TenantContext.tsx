// Simplified Tenant Context for managing current tenant
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { PlanType } from '../config/plans';

interface Tenant {
    id: string;
    name: string;
    planType: PlanType;
}

interface TenantContextValue {
    currentTenant: Tenant;
    setCurrentTenant: (tenant: Tenant) => void;
    updatePlanType: (planType: PlanType) => void;
}

// Default tenant
const DEFAULT_TENANT: Tenant = {
    id: 'demo-tenant-001',
    name: 'Demo Company',
    planType: PlanType.STARTER
};

// Create context
const TenantContext = createContext<TenantContextValue | undefined>(undefined);

// Provider component
export const TenantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentTenant, setCurrentTenant] = useState<Tenant>(() => {
        // Load from localStorage if available
        const stored = localStorage.getItem('currentTenant');
        return stored ? JSON.parse(stored) : DEFAULT_TENANT;
    });

    // Save to localStorage when tenant changes
    const handleSetTenant = (tenant: Tenant) => {
        setCurrentTenant(tenant);
        localStorage.setItem('currentTenant', JSON.stringify(tenant));
    };

    // Update plan type
    const updatePlanType = (planType: PlanType) => {
        const updated = { ...currentTenant, planType };
        handleSetTenant(updated);
    };

    return (
        <TenantContext.Provider value={{
            currentTenant,
            setCurrentTenant: handleSetTenant,
            updatePlanType
        }}>
            {children}
        </TenantContext.Provider>
    );
};

// Hook to use tenant context
export const useTenant = () => {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within TenantProvider');
    }
    return context;
};

// Sample tenants for demo
export const SAMPLE_TENANTS: Tenant[] = [
    { id: 'demo-tenant-001', name: 'Demo Company', planType: PlanType.STARTER },
    { id: 'startup-002', name: 'Startup Inc', planType: PlanType.PROFESSIONAL },
    { id: 'enterprise-003', name: 'Enterprise Corp', planType: PlanType.ENTERPRISE }
];