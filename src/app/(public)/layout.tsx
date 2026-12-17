'use client';

import { type ReactNode, useState, useEffect } from 'react';
import { PublicHeader } from '@/components/layout/public-header';
import { SDPHubHeader } from '@/components/layout/sdphub-header';
import { PublicFooter } from '@/components/layout/public-footer';
import { SDPHubFooter } from '@/components/layout/sdphub-footer';
import { ContactBubble } from '@/components/common/contact-bubble';
import { useTenant } from '@/context/tenant-context';

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [compactHeader, setCompactHeader] = useState(false);
  const { isRootDomain } = useTenant();

  // Top bar visibility: immediate snap behavior - hide when scrollY > 0, show only at scrollY === 0
  useEffect(() => {
    function handleScroll() {
      const shouldHideTopBar = window.scrollY > 0;
      setCompactHeader((prev) => (prev !== shouldHideTopBar ? shouldHideTopBar : prev));
    }

    // Set initial state
    setCompactHeader(window.scrollY > 0);
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="public-experience flex min-h-full flex-1 flex-col">
      {/* Use SDP Hub header for root domain, tenant header for tenant subdomains */}
      {isRootDomain ? (
        <SDPHubHeader compactHeader={compactHeader} />
      ) : (
        <PublicHeader compactHeader={compactHeader} />
      )}
      <main className="flex-1">{children}</main>
      {/* Use SDP Hub footer for root domain, tenant footer for tenant subdomains */}
      {isRootDomain ? (
        <SDPHubFooter />
      ) : (
        <PublicFooter />
      )}
      <ContactBubble key={compactHeader ? 'visible' : 'hidden'} show={compactHeader} />
    </div>
  );
}
