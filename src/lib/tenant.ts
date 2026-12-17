import { prisma } from "@/lib/prisma";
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
 * Resolves tenant from subdomain or env variable.
 * Returns null for root domain (SDPHUB marketing).
 * 
 * Priority:
 * 1. x-tenant-slug header (set by middleware)
 * 2. TENANT_SLUG env variable (dev mode)
 * 3. null (root domain = SDPHUB marketing)
 */
export const getTenant = cache(async (): Promise<TenantConfig | null> => {
  // Try to get tenant from middleware-set header
  const headersList = await headers();
  const tenantSlug = headersList.get("x-tenant-slug");
  
  // Fall back to env variable for development
  const slug = tenantSlug || process.env.TENANT_SLUG;
  
  if (!slug) {
    return null; // Root domain = SDPHUB marketing
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug, isActive: true },
    select: {
      id: true,
      slug: true,
      name: true,
      tagline: true,
      logoUrl: true,
      primaryColor: true,
      secondaryColor: true,
      domain: true,
      setaAccreditationNumber: true,
      saqaProviderNumber: true,
      qctoProviderNumber: true,
    },
  });

  return tenant;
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
