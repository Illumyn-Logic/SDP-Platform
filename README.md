# SDP Hub

**SDP Hub** (Skills Development Provider Hub) is a multi-tenant platform for South African Skills Development Providers. It unifies LMIS (Learner & Labour Market Information System), LMS (Learning Management System), and public portal functionality into a single Next.js codebase.

**Platform Domain:** `sdphub.co.za` (SaaS marketing)  
**Tenant Pattern:** `{slug}.sdphub.co.za` (tenant subdomains)  
**Current Mode:** Multi-tenant infrastructure with subdomain routing

---

## Multi-Tenant Architecture

### Tenant Resolution
- **Subdomain extraction:** Proxy reads `Host` header and extracts tenant slug from `{slug}.sdphub.co.za`
- **Dev/prod support:** Works with `ndzalama.localhost:3000` (dev) and `ndzalama.sdphub.co.za` (prod)
- **Fallback:** `TENANT_SLUG` env var for local testing without subdomain setup
- **Root domain detection:** `isRootDomain()` utility distinguishes platform marketing from tenant sites

### Homepage Routing
- **Root domain** (`sdphub.co.za` / `localhost:3000` with no tenant): Shows SDP Hub platform marketing page
- **Tenant subdomain** (`ndzalama.sdphub.co.za` / `ndzalama.localhost:3000`): Shows tenant-branded homepage

### Database-Driven Tenant Sites
**All tenant sites are dynamically populated from the database at request time:**
- Branding (name, tagline, colors, logo) loaded from `tenants` table
- Courses, applications, posts filtered by `tenantId`
- Contact info, accreditation numbers (SETA/SAQA/QCTO) from tenant record
- **Ndzalama serves as Template 1** — the reference implementation pattern for database-driven tenant rendering
- Future tenants will follow the same pattern: resolve tenant → fetch data by `tenantId` → render with tenant branding

### Tenant Branding Fields
Each tenant record includes:
- Slug (subdomain identifier)
- Name, tagline, description
- Logo URL, primary/secondary colors
- Domain (optional custom domain like `ndzalama.co.za`)
- SETA/SAQA/QCTO accreditation numbers
- Contact information (email, phone, address)

### Cross-Tenant Authentication
- **Cookie scope:** `.sdphub.co.za` (prod) or `localhost` (dev) allows SSO across all tenant subdomains
- **Session isolation:** User records scoped by `tenantId` with unique constraint on `(email, tenantId)`

---

## Features

- **Public Discovery Portal** — Marketing site, dynamic course catalogue, intake schedules, online applications, public certificate verification
- **Learner & Labour Market Information System (LMIS)** — Full learner lifecycle management, SETA NLRD / QCTO compliance reporting, host employer management, logbook tracking, stipend administration
- **Learning Management System (LMS)** — Digital course delivery for occupational qualifications and short courses, Portfolio of Evidence (PoE) workflows, assessor/moderator QA, automated cryptographic certificate issuance

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Auth** | NextAuth v5 (`@auth/prisma-adapter`) |
| **ORM** | Prisma 6 |
| **Database** | PostgreSQL (Neon serverless) |
| **Styling** | Tailwind CSS v4 |
| **Forms** | React Hook Form + Zod |
| **Data Fetching** | TanStack React Query v5 |
| **Deployment** | Vercel |

---

## Role-Based Access Control

All users enter through the same domain. Next.js Proxy (Next.js 16 convention) inspects the session token and routes each role to its dedicated workspace.

| Role | Dashboard Route | Primary Responsibilities |
|------|----------------|--------------------------|
| SUPER_ADMIN / ADMIN | `/admin` | Platform config, user management, accreditation, SETA reporting |
| REGISTRAR | `/admin` | Learner registrations, cohort scheduling |
| FINANCE_OFFICER | `/dashboard/finance` | Invoicing, payment reconciliation, SDL tracking |
| FACILITATOR | `/dashboard/facilitator` | Cohort attendance, class resources, completion tracking |
| ASSESSOR | `/dashboard/assessor` | PoE evaluation against SAQA/QCTO rubrics |
| MODERATOR | `/dashboard/moderator` | QA sampling, moderation reports |
| SME_MENTOR | `/dashboard/mentor` | Workplace practical oversight, logbook verification |
| HOST_EMPLOYER | `/dashboard/employer` | Sponsored learner monitoring, SDL progress |
| LEARNER | `/learn/dashboard` | Course modules, PoE uploads, results, certificates |
| PROSPECTIVE_LEARNER | Public | Browse, apply, verify credentials |

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database (or Neon serverless connection string)

### Environment Variables

Create `.env.local` and populate:

```env
# Multi-Tenant Configuration
TENANT_SLUG=                           # Empty for root domain, "ndzalama" for tenant
ROOT_DOMAIN=sdphub.co.za              # Platform root domain

# Database
DATABASE_URL=                          # PostgreSQL / Neon connection string
DATABASE_URL_UNPOOLED=                 # Neon direct connection (optional)

# Auth
AUTH_SECRET=                           # NextAuth secret (generate: `openssl rand -base64 32`)
NEXTAUTH_URL=http://localhost:3000     # App URL
```

### Quickstart — Multi-Tenant Setup

#### Option 1: Root Domain (SDP Hub Marketing)
```bash
npm install
npx prisma db push          # Apply schema (includes Tenant model)
npm run dev                 # TENANT_SLUG empty = root domain
```
Open [http://localhost:3000](http://localhost:3000) → SDP Hub platform marketing page

#### Option 2: Tenant Mode via Environment Variable
```bash
TENANT_SLUG=ndzalama npm run dev
```
Open [http://localhost:3000](http://localhost:3000) → Ndzalama tenant homepage

#### Option 3: Tenant Mode via Subdomain (Recommended)
1. Add to your hosts file:
   - **Windows:** `C:\Windows\System32\drivers\etc\hosts`
   - **macOS/Linux:** `/etc/hosts`
   
   ```
   127.0.0.1 ndzalama.localhost
   ```

2. Start dev server:
   ```bash
   npm run dev
   ```

3. Open [http://ndzalama.localhost:3000](http://ndzalama.localhost:3000) → Ndzalama tenant homepage

See `docs/SUBDOMAIN_LOCALHOST_SETUP.md` for detailed subdomain testing guide.

### Other Commands

```bash
npm run build              # Production build
npm run start              # Start production server
npm run lint               # ESLint
npx prisma studio          # Visual database browser
npx prisma generate        # Regenerate Prisma client
```

---

## Implementation Status

### ✅ Completed (Multi-Tenant Infrastructure)
- Tenant model in Prisma schema with branding fields
- TenantId foreign keys on User, Post, NewsletterSubscriber, ContactInquiry, Qualification, HostEmployer, Application, Cohort, Enrollment
- Subdomain extraction proxy (`src/proxy.ts`)
- Tenant resolution utilities (`src/lib/tenant.ts`)
- Conditional homepage routing (`src/app/(public)/page.tsx`)
- SDP Hub platform marketing page (`src/app/(public)/page-sdphub.tsx`)
- Tenant homepage template (`src/app/(public)/page-tenant.tsx`) — Ndzalama as Template 1
- Local subdomain testing setup documented
- **Architecture:** Database-driven tenant rendering — all tenant sites dynamically populated from database at request time

### 🚧 In Progress (Data Layer Migration)
- Database migration not yet applied (schema staged, run `npx prisma migrate dev --name add_multitenant_support`)
- Seed data not yet updated with Tenant records
- Data fetching not yet tenant-aware (all queries need `where: { tenantId }` filter)
- Server components not yet using `getTenant()` / `requireTenant()` for database queries
- Headers/layouts not yet loading branding from database (currently hardcoded)
- **Next step:** Make tenant sites fully dynamic by fetching tenant record and filtering all content by `tenantId`

### 📋 Roadmap
1. **Phase 1:** Run Prisma migration, create seed tenant ("ndzalama")
2. **Phase 2:** Make all data queries tenant-aware (add `where: { tenantId }`)
3. **Phase 3:** Update auth flow to assign tenantId on user creation
4. **Phase 4:** Migrate existing data (backfill tenantId for legacy records)
5. **Phase 5:** Add tenant admin UI for branding customization
6. **Phase 6:** Implement custom domain mapping (CNAME verification)
7. **Phase 7:** Add tenant creation workflow for new SDP Hub clients
8. **Phase 8:** Production deployment with wildcard DNS (`*.sdphub.co.za`)

---

## Deployment Model

### Current: Multi-Tenant with Subdomain Routing

Single Next.js codebase serves all tenants. Tenant resolved from subdomain pattern `{slug}.sdphub.co.za` or `{slug}.localhost` (dev). Configuration from `tenants` table in shared PostgreSQL database. Cookie scoped to root domain for cross-subdomain SSO.

**Testing:**
- **Root domain:** `localhost:3000` (empty `TENANT_SLUG`) → SDP Hub marketing
- **Tenant via env:** `TENANT_SLUG=ndzalama` → Ndzalama homepage
- **Tenant via subdomain:** `ndzalama.localhost:3000` → Ndzalama homepage (requires hosts file)

### Legacy: Dedicated Mode (Deprecated, Not in Use)

Previously used one Vercel project per client with deployment-specific branding JSON. This mode is **deprecated** and not part of the current architecture.

---

## DNS Configuration (Production)

For wildcard subdomain support (`*.sdphub.co.za`), configure these DNS records:

| Type | Host | Value |
|------|------|-------|
| CNAME | @ | cname.vercel-dns.com |
| CNAME | www | cname.vercel-dns.com |
| CNAME | * | cname.vercel-dns.com |

Vercel automatically issues wildcard SSL certificates. Add the following domains in Vercel project settings:

- `sdphub.co.za` (platform marketing)
- `www.sdphub.co.za`
- `*.sdphub.co.za` (all tenant subdomains)

**Custom Tenant Domains:** Tenants can optionally configure custom domains (e.g., `ndzalama.co.za`) by adding a CNAME record pointing to their tenant subdomain, then adding the domain in Vercel settings.

---

## Folder Structure

```
sdp-platform/
├── docs/                              # Documentation & reference materials
│   ├── NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md
│   ├── ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md
│   ├── IMPLEMENTATION_GUIDE.md
│   └── courses/                       # Course content documents
├── migrations/                        # Raw SQL migration files
├── prisma/
│   ├── schema.prisma                  # Prisma schema (PostgreSQL, RBAC models)
│   └── migrations/                    # Prisma-managed migration history
├── public/                            # Static assets
│   └── images/
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout
│   │   ├── globals.css                # Global styles (Tailwind entry)
│   │   ├── (public)/                  # Public marketing site (no auth)
│   │   │   ├── layout.tsx             # PublicHeader + PublicFooter
│   │   │   ├── page.tsx               # Homepage router (root vs tenant)
│   │   │   ├── page-sdphub.tsx        # SDP Hub platform marketing
│   │   │   ├── page-tenant.tsx        # Tenant homepage template
│   │   │   ├── about/, courses/, apply/, contact/, verify/, ...
│   │   ├── (auth)/                    # Authentication pages
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── learn/                     # LMS Experience
│   │   │   ├── layout.tsx             # LearnHeader + LMS shell
│   │   │   ├── page.tsx               # LMS landing at /learn
│   │   │   └── dashboard/
│   │   │       └── layout.tsx         # LearnDashboardSidebar
│   │   └── (dashboard)/               # Admin/staff dashboards
│   │       ├── layout.tsx             # DashboardSidebar + DashboardHeader
│   │       ├── admin/, assessor/, facilitator/, moderator/
│   ├── auth.ts                        # NextAuth v5 configuration
│   ├── proxy.ts                       # Next.js 16 proxy: subdomain extraction + RBAC
│   ├── components/
│   │   ├── common/                    # Shared business components
│   │   ├── layout/                    # Shell components
│   │   │   ├── public-header.tsx
│   │   │   ├── public-footer.tsx
│   │   │   ├── learn-header.tsx
│   │   │   ├── dashboard-header.tsx
│   │   │   └── dashboard-sidebar.tsx
│   │   ├── learn/                     # LMS-specific components
│   │   ├── admin/                     # Admin-specific components
│   │   └── ui/                        # Primitive UI building blocks
│   ├── context/
│   ├── data/                          # Static/seed data modules
│   ├── lib/
│   │   ├── prisma.ts                  # Prisma client singleton
│   │   ├── tenant.ts                  # Tenant resolution utilities
│   │   └── utils.ts                   # General utilities
│   └── types/                         # Global TypeScript declarations
├── types/                             # Additional type definitions
├── .env                               # Environment variables (never commit secrets)
├── .env.local                         # Local overrides (git-ignored)
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.ts                 # Tailwind v4 config (if present)
├── next.config.ts
├── AGENTS.md                          # Canonical agent context
├── CLAUDE.md                          # Condensed agent rules
└── README.md                          # This file
```

---

## Key Concepts

**Route Groups** — The `(public)`, `(auth)`, and `(dashboard)` folders are Next.js route groups. The parentheses keep them out of the URL path while letting each group share its own layout, loading states, and proxy rules.

**Multi-Tenant Routing** — The root `page.tsx` in `(public)` acts as a router: if `isRootDomain()` returns true, it renders the SDP Hub marketing page; otherwise it renders the tenant-branded homepage. Subdomain extraction happens in the proxy, setting the `x-tenant-slug` header for downstream server components.

**RBAC Proxy** — `src/proxy.ts` (Next.js 16 convention) handles both tenant resolution (subdomain extraction) and role-based access control, inspecting session roles and protecting dashboard routes.

**Prisma + Neon** — The schema in `prisma/schema.prisma` targets PostgreSQL. Raw SQL equivalents live in `migrations/` for direct Neon / Supabase deployment without the Prisma migration engine.

---

## Documentation

- **[AGENTS.md](./AGENTS.md)** — Canonical agent context with multi-tenant architecture details
- **[CLAUDE.md](./CLAUDE.md)** — Condensed top-10 rules for quick reference
- **[docs/SUBDOMAIN_LOCALHOST_SETUP.md](./docs/SUBDOMAIN_LOCALHOST_SETUP.md)** — Local subdomain testing guide
- **[docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md](./docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md)** — Original system blueprint (reference for NLRD/SETA requirements)
- **[docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md](./docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md)** — Programme/curriculum builder spec
- **[docs/IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md)** — UI redesign & LMIS functional enhancements
- **[docs/PROJECT_SCAN_2026-10-10.md](./docs/PROJECT_SCAN_2026-10-10.md)** — Comprehensive codebase scan (October 2026)

---

## First Tenant: Ndzalama Training

**Ndzalama Training** is the first tenant and serves as **Template 1** — the reference implementation for database-driven tenant site rendering.

- **Tenant Slug:** `ndzalama`
- **Production Domain:** `ndzalama.sdphub.co.za` (future: custom domain `ndzalama.co.za`)
- **Dev Domain:** `ndzalama.localhost:3000`
- **Accreditation:** ETDP SETA (`ETDP0204`), SAQA ODETDP (`50334`), QCTO
- **Status:** Template homepage implemented; full database integration pending (branding, courses, posts to be dynamically loaded)

**Architecture Pattern:** Ndzalama establishes the database-driven rendering pattern that all future tenants will follow:
1. Resolve tenant from subdomain
2. Fetch tenant record from database (`tenants` table)
3. Query all content filtered by `tenantId` (courses, posts, applications, etc.)
4. Render page with tenant-specific branding and content

Future tenants will reuse this same pattern, with all data dynamically populated from the database rather than hardcoded.

---

## License

Proprietary — All Rights Reserved

**Maintainer:** Illumyn / Ebullient Theory  
**Contact:** [Contact information here]

---

**Last Updated:** December 17, 2026
