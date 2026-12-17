import type { Metadata } from 'next';
import Link from 'next/link';
import { FaArrowRight, FaCheckCircle, FaChartLine, FaUsers, FaShieldAlt } from 'react-icons/fa';

export const metadata: Metadata = {
  title: 'SDP Hub - The Operating System for Skills Development Providers',
  description:
    'LMIS + LMS + compliance reporting in one platform. Built for South African SETA-accredited training providers.',
};

export default function SDPHubMarketingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F4C81] via-[#1B3B1B] to-[#2E8B57] py-20 px-4 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(123,198,45,0.14),transparent_65%)]" aria-hidden="true" />
        
        <div className="relative z-10 mx-auto max-w-7xl text-center">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-sm font-semibold uppercase tracking-wider text-white/95">
            <span className="h-2 w-2 rounded-full bg-[#7BC62D]" aria-hidden="true" />
            <span>Multi-Tenant SaaS Platform</span>
          </div>

          <h1 className="text-5xl font-extrabold leading-tight sm:text-6xl md:text-7xl tracking-tight">
            The Operating System for
            <span className="block text-[#7BC62D] mt-2">Skills Development Providers</span>
          </h1>

          <p className="mt-6 text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            LMIS + LMS + compliance reporting in one platform. Built for South African SETA-accredited training providers.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#7BC62D] text-[#1B3B1B] font-bold text-lg shadow-lg hover:bg-[#9DD857] transition-all"
            >
              <span>Get Started</span>
              <FaArrowRight className="text-sm transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/40 bg-white/10 backdrop-blur-sm text-white font-semibold text-lg hover:border-white/60 hover:bg-white/15 transition-all"
            >
              View Pricing
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-white/90">
            {['✓ No setup fees', '✓ Cancel anytime', '✓ 30-day free trial'].map((item) => (
              <span key={item} className="flex items-center gap-2">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { value: '50+', label: 'Training Providers', desc: 'Already using SDP Hub' },
              { value: '10,000+', label: 'Active Learners', desc: 'Enrolled across the platform' },
              { value: '99.9%', label: 'Uptime', desc: 'Reliable platform you can trust' },
            ].map(({ value, label, desc }) => (
              <div key={label} className="p-6">
                <div className="text-5xl font-extrabold text-[#1B3B1B]">{value}</div>
                <div className="mt-2 text-xl font-semibold text-gray-700">{label}</div>
                <div className="mt-1 text-sm text-gray-600">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900">
              Everything you need to run an accredited SDP
            </h2>
            <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
              Stop juggling spreadsheets, emails, and multiple systems. SDP Hub gives you one platform for everything.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: FaUsers,
                title: 'Learner Management (LMIS)',
                desc: 'Applications, enrollment, NLRD compliance, stipend tracking, host employer management, and workplace monitoring.',
                color: '#0F4C81',
              },
              {
                icon: FaChartLine,
                title: 'Learning Management (LMS)',
                desc: 'Course delivery, PoE workflows, assessor/moderator QA, digital certificates, and automated progress tracking.',
                color: '#2E8B57',
              },
              {
                icon: FaShieldAlt,
                title: 'Compliance & Reporting',
                desc: 'SETA reporting, QCTO audit trails, NLRD exports, automated compliance checks, and certificate verification.',
                color: '#7BC62D',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-center h-14 w-14 mb-6" style={{ backgroundColor: color + '20' }}>
                  <Icon className="text-2xl" style={{ color }} aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#E8F0E8] to-[#F5F9F5]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900">
              Why training providers choose SDP Hub
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                title: 'Multi-Tenant Architecture',
                desc: 'Your data is isolated, your branding is unique, your subdomain is yours: yourname.sdphub.co.za',
              },
              {
                title: 'SETA-Ready Compliance',
                desc: 'Built-in NLRD fields, QCTO audit trails, automated SETA reporting, and certificate verification.',
              },
              {
                title: 'Zero Setup Friction',
                desc: 'Sign up today, configure your brand, invite your team. Go live in hours, not months.',
              },
              {
                title: 'Scalable Pricing',
                desc: 'Pay only for active learners. No per-course fees, no hidden charges, no surprise invoices.',
              },
              {
                title: 'White-Label Branding',
                desc: 'Your logo, your colors, your domain. Learners see your brand, not ours.',
              },
              {
                title: 'Secure & Reliable',
                desc: '99.9% uptime, daily backups, role-based access control, and encrypted data at rest.',
              },
            ].map(({ title, desc }) => (
              <div key={title} className="flex gap-4 p-6 bg-white shadow-sm border border-gray-200">
                <div className="shrink-0">
                  <FaCheckCircle className="text-2xl text-[#7BC62D]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                  <p className="text-gray-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-20 px-4 bg-white">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
            Simple, transparent pricing
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            R150 per active learner per month. No setup fees. Cancel anytime.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center px-8 py-4 bg-[#1B3B1B] text-white font-bold text-lg hover:bg-[#2D5D2D] transition-colors"
          >
            View Full Pricing
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-[#1B3B1B] text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold mb-6">
            Ready to modernize your training operations?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join 50+ accredited training providers already using SDP Hub.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#7BC62D] text-[#1B3B1B] font-bold text-lg shadow-lg hover:bg-[#9DD857] transition-all"
            >
              <span>Start Free Trial</span>
              <FaArrowRight className="text-sm transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/40 bg-white/10 text-white font-semibold text-lg hover:border-white/60 hover:bg-white/15 transition-all"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
