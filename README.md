# SDP Hub

**SDP Hub** (Skills Development Provider Hub) is the multi-tenant operating system for South African Skills Development Providers. It unifies LMIS (Learner & Labour Market Information System), LMS (Learning Management System), and public portal functionality into a single Next.js platform. Each tenant receives a dedicated subdomain on `sdphub.co.za` with functional routing via subdomains like `auth.`, `apply.`, `admin.`, `learn.`, and `lmis.`.

**Platform Domain:** `sdphub.co.za`  
**Campaign Domain:** `sdpgo.co.za` (marketing redirects)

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

All users enter through the same domain. Next.js Middleware inspects the session token and routes each role to its dedicated workspace.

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

Create `.env.local` and populate the following:

```env
# Deployment
DEPLOYMENT=example                     # Deployment slug (e.g., "ndzalama", "example")
PLATFORM_MODE=dedicated                # "dedicated" or "saas"

# Platform Domain
NEXT_PUBLIC_PLATFORM_DOMAIN=sdphub.co.za

# Auth Cookie Domain
# Dedicated mode: set to deployment root (e.g., ".ndzalama.co.za")
# SaaS mode: leave empty (resolved at runtime to ".{slug}.sdphub.co.za")
AUTH_COOKIE_DOMAIN=                    # e.g., ".ndzalama.co.za" for dedicated

# Database
DATABASE_URL=                          # PostgreSQL / Neon connection string
DATABASE_URL_UNPOOLED=                 # Neon direct connection (optional)

# Auth
AUTH_SECRET=                           # NextAuth secret (generate: `openssl rand -base64 32`)
NEXTAUTH_URL=http://localhost:3000     # App URL (production: https://ndzalama.co.za)
```

### Quickstart

```bash
# Install dependencies
npm install

# Push database schema
npx prisma db push

# Start development server (Ndzalama deployment)
DEPLOYMENT=ndzalama npm run dev

# Or start with example deployment
DEPLOYMENT=example npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Commands

```bash
npm run build              # Production build
npm run start              # Start production server
npm run lint               # ESLint
npx prisma studio          # Visual database browser
npx prisma generate        # Regenerate Prisma client
```

---

## Deployment Model

### Dedicated Mode (Current Implementation)

One Vercel project per client. Configuration from `deployments/<slug>/branding.json` (when present). Cookie domain scoped to deployment root (e.g., `.ndzalama.co.za`).

**Example:** Ndzalama Training
- Deployment: `deployments/ndzalama/`
- Domains: `ndzalama.co.za` / `ndzalama.org.za`
- Accreditation: ETDP SETA `ETDP0204`, SAQA ODETDP `50334`

### SaaS Mode (Roadmap, Not Yet Built)

Single Vercel project serves all tenants. Tenant resolved from `Host` header subdomain pattern `{slug}.sdphub.co.za`. Configuration from `tenants` table JSONB column. Shared Neon database with Postgres Row-Level Security (RLS). Cookie scoped to tenant subtree `.{slug}.sdphub.co.za` (NEVER platform root).

---

## DNS Configuration (AfriHost)

For wildcard subdomain support (`*.sdphub.co.za`), configure these CNAME records in AfriHost:

| Type | Host | Value |
|------|------|-------|
| CNAME | @ | cname.vercel-dns.com |
| CNAME | www | cname.vercel-dns.com |
| CNAME | * | cname.vercel-dns.com |

Vercel automatically issues wildcard SSL certificates. Add the following domains in Vercel project settings:

- `sdphub.co.za`
- `www.sdphub.co.za`
- `*.sdphub.co.za`
- `sdpgo.co.za` (campaign domain)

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
│   │   │   ├── page.tsx               # Homepage at /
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

**Route Groups** — The `(public)`, `(auth)`, and `(dashboard)` folders are Next.js route groups. The parentheses keep them out of the URL path while letting each group share its own layout, loading states, and middleware.

**RBAC Middleware** — `src/auth.ts` and Next.js Middleware (when implemented) protect dashboard routes, inspecting the session role claim and redirecting unauthorized access back to login.

**Prisma + Neon** — The schema in `prisma/schema.prisma` targets PostgreSQL. Raw SQL equivalents live in `migrations/` for direct Neon / Supabase deployment without the Prisma migration engine.

---

## Documentation

- **[AGENTS.md](./AGENTS.md)** — Canonical agent context & repository guide
- **[CLAUDE.md](./CLAUDE.md)** — Condensed top-10 rules for quick reference
- **[docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md](./docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md)** — Original system blueprint (reference for NLRD/SETA requirements)
- **[docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md](./docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md)** — Programme/curriculum builder spec
- **[docs/IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md)** — UI redesign & LMIS functional enhancements
- **[docs/PROJECT_SCAN_2026-10-10.md](./docs/PROJECT_SCAN_2026-10-10.md)** — Comprehensive codebase scan (October 2026)

---

## First Deployment: Ndzalama Training

**Ndzalama Training** is the first dedicated deployment and reference implementation of SDP Hub.

- **Deployment:** `deployments/ndzalama/`
- **Domains:** `ndzalama.co.za` / `ndzalama.org.za`
- **Accreditation:** ETDP SETA (`ETDP0204`), SAQA ODETDP (`50334`), QCTO
- **Mode:** Dedicated (single-tenant Vercel project)

Ndzalama config files in `deployments/ndzalama/` must remain stable and backward-compatible. Any platform-level change affecting Ndzalama requires explicit migration path or review/approval.

---

## License

Proprietary — All Rights Reserved

**Maintainer:** Illumyn / Ebullient Theory  
**Contact:** [Contact information here]

---

**Last Updated:** December 17, 2026
