import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Geist_Mono } from 'next/font/google';
import './globals.css';
// import { AuthSessionProvider } from '@/context/session-provider'; // Disabled for UI demo
import { ThemeProvider } from '@/context/theme-provider';
import { TenantProvider } from '@/context/tenant-context';
import { getTenant, isRootDomain } from '@/lib/tenant';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | SDP Hub',
    default: 'SDP Hub — The Operating System for Skills Development Providers',
  },
  description:
    'SDP Hub is the multi-tenant platform for South African Skills Development Providers, unifying LMIS, LMS, and public portal functionality.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Resolve tenant for context (server-side, no DB query in demo mode)
  const tenant = await getTenant();
  const isRoot = await isRootDomain();
  
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-[#0a0a0a] text-text-primary dark:text-white">
        <ThemeProvider>
          <TenantProvider tenant={tenant} isRootDomain={isRoot}>
            {/* AuthSessionProvider disabled for UI/UX demo */}
            {children}
          </TenantProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}