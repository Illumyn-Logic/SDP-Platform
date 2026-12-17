import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaArrowRight,
} from 'react-icons/fa';

const platformLinks = [
  { label: 'About SDP Hub', href: '/about' },
  { label: 'Features', href: '/#features' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Our Clients', href: '/#tenants' },
  { label: 'Contact', href: '/contact' },
];

const resourceLinks = [
  { label: 'Documentation', href: '/docs' },
  { label: 'API Reference', href: '/api' },
  { label: 'Support', href: '/support' },
  { label: 'Blog', href: '/blog' },
  { label: 'Case Studies', href: '/case-studies' },
];

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms-of-use' },
  { label: 'Service Level Agreement', href: '/sla' },
  { label: 'Data Protection', href: '/data-protection' },
];

export function SDPHubFooter() {
  return (
    <footer className="mt-auto bg-[#111] text-gray-300 dark:bg-[#071407] dark:text-[#d3dfd0]">
      {/* Main footer content */}
      <div className="border-b border-white/10 py-14">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand column */}
            <div>
              <Link href="/" className="inline-block mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center bg-gradient-to-br from-[#3C7B32] to-[#7BC62D] text-white font-bold text-xl">
                    S
                  </div>
                  <span className="text-xl font-bold text-white">
                    SDP Hub
                  </span>
                </div>
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed mb-5">
                The operating system for South African Skills Development Providers.
                Unifying LMIS, LMS, and public portal functionality.
              </p>
              <div className="inline-flex items-center gap-0 overflow-hidden border border-white/20 shadow-xs">
                {[
                  { href: '#', label: 'Facebook', Icon: FaFacebookF, bg: 'bg-[#1877f2] hover:bg-[#166fe5]' },
                  { href: '#', label: 'Instagram', Icon: FaInstagram, bg: 'bg-[#e4405f] hover:bg-[#d62e4e]' },
                  { href: '#', label: 'Twitter', Icon: FaTwitter, bg: 'bg-[#1da1f2] hover:bg-[#1a8cd8]' },
                  { href: '#', label: 'LinkedIn', Icon: FaLinkedinIn, bg: 'bg-[#0a66c2] hover:bg-[#004182]' },
                ].map(({ href, label, Icon, bg }) => (
                  <a
                    key={label}
                    href={href}
                    target={href !== '#' ? '_blank' : undefined}
                    rel={href !== '#' ? 'noopener noreferrer' : undefined}
                    aria-label={label}
                    className={`flex h-9 w-9 items-center justify-center text-white text-sm transition-colors hover:brightness-110 ${bg}`}
                  >
                    <Icon aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* Platform Links */}
            <div>
              <h6 className="text-white text-sm font-semibold uppercase tracking-widest mb-5">
                Platform
              </h6>
              <ul className="space-y-2.5">
                {platformLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-brand-secondary transition-colors group"
                    >
                      <FaArrowRight
                        className="text-xs text-brand-secondary opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h6 className="text-white text-sm font-semibold uppercase tracking-widest mb-5">
                Resources
              </h6>
              <ul className="space-y-2.5">
                {resourceLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-brand-secondary transition-colors group"
                    >
                      <FaArrowRight
                        className="text-xs text-brand-secondary opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h6 className="text-white text-sm font-semibold uppercase tracking-widest mb-5">
                Get in Touch
              </h6>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <FaMapMarkerAlt
                    className="text-brand-secondary mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-gray-400">
                    Johannesburg, Gauteng,<br />
                    South Africa
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <FaPhone className="text-brand-secondary shrink-0" aria-hidden="true" />
                  <a
                    href="tel:+27877779999"
                    className="text-sm text-gray-400 hover:text-brand-secondary transition-colors"
                  >
                    +(27) 87 777 9999
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <FaEnvelope className="text-brand-secondary shrink-0" aria-hidden="true" />
                  <a
                    href="mailto:hello@sdphub.co.za"
                    className="text-sm text-gray-400 hover:text-brand-secondary transition-colors"
                  >
                    hello@sdphub.co.za
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </Container>
      </div>

      {/* Bottom bar */}
      <div className="py-5">
        <Container className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} SDP Hub. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {legalLinks.map((link, index) => (
              <span key={link.href} className="flex items-center gap-4">
                {index > 0 && <span className="text-white/20">|</span>}
                <Link href={link.href} className="hover:text-brand-secondary transition-colors">
                  {link.label}
                </Link>
              </span>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  );
}
