'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { TenantConfig } from '@/lib/tenant';

interface TenantContextValue {
  tenant: TenantConfig | null;
  isRootDomain: boolean;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({
  children,
  tenant,
  isRootDomain,
}: {
  children: ReactNode;
  tenant: TenantConfig | null;
  isRootDomain: boolean;
}) {
  return (
    <TenantContext.Provider value={{ tenant, isRootDomain }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}
