import { cache } from "react";
import { headers } from "next/headers";

export type TenantConfig = {
  id: string;
  slug: string;
  name: string;
  tagline?: string | null;
  logoUrl?: string | null;
  primaryColor: string;
  secondaryColor: string;
  domain?: string | null;
  setaAccreditationNumber?: string | null;
  saqaProviderNumber?: string | null;
  qctoProviderNumber?: string | null;
};

/**
 * MOCK TENANT DATA (for UI/UX demonstration without database)
 * TODO: Replace with database queries after DB review
 */
const MOCK_TENANTS: Record<string, TenantConfig> = {
  ndzalama: {
    id: "1",
    slug: "ndzalama",
    name: "Ndzalama Training",
    tagline: "Empowering Growth Through Education",
    logoUrl: "/images/brand/logo.png",
    primaryColor: "#3C7B32",
    secondaryColor: "#7BC62D",
    domain: null,
    setaAccreditationNumber: "ETDP0204",
    saqaProviderNumber: "50334",
    qctoProviderNumber: null,
  },
  example: {
    id: "2",
    slug: "example",
    name: "Example Training Institute",
    tagline: "Excellence in Skills Development",
    logoUrl: null,
    primaryColor: "#1e40af",
    secondaryColor: "#3b82f6",
    domain: null,
    setaAccreditationNumber: "SETA0001",
    saqaProviderNumber: "12345",
    qctoProviderNumber: "QCTO001",
  },
};

/**
 * Resolves tenant from subdomain or env variable.
 * Returns null for root domain (SDPHUB marketing).
 * 
 * Priority:
 * 1. x-tenant-slug header (set by proxy)
 * 2. TENANT_SLUG env variable (dev mode)
 * 3. null (root domain = SDPHUB marketing)
 * 
 * NOTE: Currently uses mock data for UI/UX demonstration.
 * Database integration pending DB schema review.
 */
export const getTenant = cache(async (): Promise<TenantConfig | null> => {
  // Try to get tenant from proxy-set header
  const headersList = await headers();
  const tenantSlug = headersList.get("x-tenant-slug");
  
  // Fall back to env variable for development
  const slug = tenantSlug || process.env.TENANT_SLUG;
  
  if (!slug) {
    return null; // Root domain = SDPHUB marketing
  }

  // Return mock tenant data (no database query)
  return MOCK_TENANTS[slug] || null;
});

/**
 * Gets tenant slug from request headers or env.
 * Does not hit database.
 */
export const getTenantSlug = cache(async (): Promise<string | null> => {
  const headersList = await headers();
  const tenantSlug = headersList.get("x-tenant-slug");
  return tenantSlug || process.env.TENANT_SLUG || null;
});

/**
 * Throws error if tenant cannot be resolved.
 * Use in protected tenant-only routes.
 */
export const requireTenant = async (): Promise<TenantConfig> => {
  const tenant = await getTenant();
  
  if (!tenant) {
    throw new Error("Tenant required but not found");
  }
  
  return tenant;
};

/**
 * Check if current request is on SDPHUB root domain (not a tenant subdomain)
 */
export const isRootDomain = cache(async (): Promise<boolean> => {
  const slug = await getTenantSlug();
  return slug === null;
});
