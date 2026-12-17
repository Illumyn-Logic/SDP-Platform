import type { Metadata } from 'next';
import { isRootDomain } from '@/lib/tenant';
import SDPHubMarketingPage from './page-sdphub';
import TenantHomePage from './page-tenant';

export const metadata: Metadata = {
  title: 'Home',
  description:
    'SDP Hub — The operating system for Skills Development Providers',
};

export default async function HomePage() {
  const isRoot = await isRootDomain();
  
  if (isRoot) {
    // Root domain: Show SDPHUB marketing site
    return <SDPHubMarketingPage />;
  }
  
  // Tenant subdomain: Show tenant-branded homepage
  return <TenantHomePage />;
}
