# SDP Hub — Agent Context & Repository Guide

**Product:** SDP Hub (Skills Development Provider Hub)  
**Platform Domain:** `sdphub.co.za` (production)  
**Campaign Domain:** `sdpgo.co.za` (marketing redirects)  
**Package:** `sdphub`  
**Repository:** `sdp-platform`

SDP Hub is the multi-tenant operating system for South African Skills Development Providers, unifying LMIS (Learner & Labour Market Information System), LMS (Learning Management System), and public portal functionality into a single Next.js platform. Tenants access via subdomain (`{slug}.sdphub.co.za`) with functional routing like `auth.`, `apply.`, `admin.`, `learn.`, and `lmis.`.

---

## 1. Tech Stack

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| **Framework** | Next.js | 16.3.1 | App Router, Server Components, Server Actions |
| **Language** | TypeScript | 5.x | Strict mode enabled |
| **Styling** | Tailwind CSS | 4.x | Inline theming (v4 syntax) |
| **Database** | PostgreSQL | Latest | Via Neon serverless |
| **ORM** | Prisma | 6.19.3 | Type-safe client generation |
| **Auth** | NextAuth v5 | beta.32 | JWT strategy, `src/auth.ts` |
| **Adapter** | `@auth/prisma-adapter` | 2.11.3 | User/Session/Account models |
| **Forms** | React Hook Form | 7.85.0 | + Zod 4.4.3 validation |
| **State** | TanStack Query | 5.101.4 | Server state management |
| **Deployment** | Vercel | Latest | Edge middleware, wildcard SSL |
| **DNS** | AfriHost | - | Wildcard CNAME `*` → `cname.vercel-dns.com` |

---

## 2. Architecture

### Single Repository, Multi-Tenant Routing

**Current Implementation:**
- Single Next.js codebase with subdomain-based tenant resolution
- Proxy (`src/proxy.ts`) extracts subdomain from hostname, sets `x-tenant-slug` header
- `src/lib/tenant.ts` resolves tenant config from database or env variable
- Conditional homepage routing: root domain shows SDPHUB marketing, subdomain shows tenant site
- Cross-subdomain auth via root-domain cookies (`.sdphub.co.za` in prod, `localhost` in dev)
- Tenant isolation via Postgres RLS + `tenantId` foreign key on all major models

### Route Groups

```
src/app/
  layout.tsx                     # Root: fonts, html, body only — no nav
  (public)/
    layout.tsx                   # PublicHeader + PublicFooter
    page.tsx                     # Conditional: SDPHUB marketing vs tenant homepage
    page-sdphub.tsx              # SDPHUB marketing homepage
    page-tenant.tsx              # Tenant-branded homepage (Ndzalama style)
    courses/, apply/, about/, verify/, ...
  (auth)/
    login/page.tsx               # Shared sign-in, no outer nav
    register/page.tsx            # Shared registration, no outer nav
  learn/
    layout.tsx                   # LearnHeader (guest) or LMS shell (signed-in learner)
    page.tsx                     # LMS landing at /learn
    dashboard/
      layout.tsx                 # LearnDashboardSidebar + per-page content
  (dashboard)/
    layout.tsx                   # DashboardSidebar + DashboardHeader (admin shell)
    admin/, dashboard/, assessor/, facilitator/, moderator/
```

### Subdomain Routing

**Development:**
- `localhost:3000` → SDPHUB marketing (empty `TENANT_SLUG`)
- `localhost:3000` with `TENANT_SLUG=ndzalama` → Ndzalama homepage
- `ndzalama.localhost:3000` → Ndzalama homepage (requires hosts file setup)

**Production:**
- `sdphub.co.za` → SDPHUB marketing + tenant discovery
- `ndzalama.sdphub.co.za` → Ndzalama tenant site
- Future: `auth.ndzalama.sdphub.co.za` → tenant-scoped authentication
- Future: `admin.ndzalama.sdphub.co.za` → tenant admin/LMIS
- Future: `learn.ndzalama.sdphub.co.za` → tenant LMS

### Cross-Subdomain Authentication

- NextAuth v5 cookies scoped to `.sdphub.co.za` (prod) or `localhost` (dev)
- Allows SSO across auth/admin/learn/lmis subdomains within same tenant
- **Critical:** In SaaS mode, cookies MUST scope to `.{slug}.sdphub.co.za`, NEVER `.sdphub.co.za` root (prevents cross-tenant session leakage)

### Tenant Isolation

- **Postgres RLS (Future):** Row-Level Security policies filter all queries by `tenantId`
- **Foreign keys:** All models reference `tenantId`:
  - User, Post, NewsletterSubscriber, ContactInquiry
  - Qualification, CourseModule
  - Application, Enrollment, Cohort
  - HostEmployer
- **Unique constraints:** Compound keys (`tenantId` + field) allow same email/code across tenants

---

## 3. RBAC (Role-Based Access Control)

**Enum:** `UserRole` (11 roles)

| Role | Dashboard Route | Primary Responsibilities |
|------|----------------|--------------------------|
| **SUPER_ADMIN** | `/admin` | Platform config, user management, audit logs, system maintenance |
| **ADMIN** | `/admin` | Institution operations, accreditation, SETA reporting |
| **REGISTRAR** | `/admin` | Learner registrations, cohort scheduling, enrollment pipeline |
| **FINANCE_OFFICER** | `/dashboard/finance` | Invoicing, payment reconciliation, SDL tracking |
| **FACILITATOR** | `/dashboard/facilitator` | Cohort attendance, class resources, completion tracking |
| **ASSESSOR** | `/dashboard/assessor` | PoE evaluation against SAQA/QCTO rubrics |
| **MODERATOR** | `/dashboard/moderator` | QA sampling (10-20%), moderation reports |
| **SME_MENTOR** | `/dashboard/mentor` | Workplace practical oversight, logbook verification |
| **HOST_EMPLOYER** | `/dashboard/employer` | Sponsored learner monitoring, SDL progress |
| **LEARNER** | `/learn/dashboard` | Course modules, PoE uploads, results, certificates |
| **PROSPECTIVE_LEARNER** | Public | Browse, apply, verify credentials |

**Proxy RBAC:** `src/proxy.ts` (Next.js 16 convention) inspects session JWT `role` claim, enforces route access, redirects unauthorized to `/login`.

---

## 4. Folder Structure

```
sdp-platform/
├── .kiro/                             # Kiro IDE config
├── docs/                              # Documentation
│   ├── NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md
│   ├── ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md
│   ├── SUBDOMAIN_LOCALHOST_SETUP.md   # Local dev subdomain setup guide
│   └── courses/                       # Course content materials
├── migrations/                        # Raw SQL migrations
├── prisma/
│   ├── schema.prisma                  # Multi-tenant schema (Tenant model + tenantId refs)
│   └── migrations/                    # Prisma migration history
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── (public)/
│   │   │   ├── page.tsx               # Router: SDPHUB vs tenant
│   │   │   ├── page-sdphub.tsx        # SDPHUB marketing
│   │   │   ├── page-tenant.tsx        # Tenant homepage
│   │   ├── (auth)/                    # Login/register
│   │   ├── learn/                     # LMS
│   │   └── (dashboard)/               # Admin dashboards
│   ├── auth.ts                        # NextAuth v5 config
│   ├── proxy.ts                       # Next.js 16 proxy: subdomain extraction + RBAC
│   ├── components/
│   │   ├── layout/                    # Headers, footers, sidebars
│   │   ├── common/                    # Business components
│   │   ├── learn/                     # LMS components
│   │   ├── admin/                     # Admin components
│   │   └── ui/                        # Primitives
│   ├── lib/
│   │   ├── tenant.ts                  # Tenant resolution utilities
│   │   ├── prisma.ts                  # Prisma singleton
│   │   └── utils.ts                   # Utilities
│   └── types/                         # TypeScript declarations
├── .env, .env.local                   # Environment variables
├── package.json
├── AGENTS.md                          # This file
├── CLAUDE.md                          # Condensed rules
└── README.md                          # Quickstart
```

---

## 5. Domain Strategy

### Production Platform

**Primary:** `sdphub.co.za` — SDPHUB marketing + tenant discovery  
**Campaign:** `sdpgo.co.za` — Sales/landing redirects (301 to `sdphub.co.za`)

### Tenant Subdomain Pattern

`{slug}.sdphub.co.za` (e.g., `ndzalama.sdphub.co.za`)

**Functional subdomains (future):**
- `auth.{slug}.sdphub.co.za` → tenant-scoped authentication
- `apply.{slug}.sdphub.co.za` → application intake
- `admin.{slug}.sdphub.co.za` → admin/LMIS operations
- `learn.{slug}.sdphub.co.za` → LMS delivery
- `lmis.{slug}.sdphub.co.za` → alias to admin

### Reserved Slugs

Cannot be used as tenant identifiers:

`www`, `app`, `admin`, `api`, `auth`, `mail`, `billing`, `portal`, `dev`, `staging`, `support`, `status`, `blog`, `cdn`, `static`, `docs`, `help`, `legal`, `signup`, `login`, `learn`, `lmis`, `apply`, `dashboard`, `finance`, `mentor`, `assessor`, `moderator`, `facilitator`, `employer`

### DNS Configuration (AfriHost)

Wildcard CNAME records:

| Type | Host | Value |
|------|------|-------|
| CNAME | @ | cname.vercel-dns.com |
| CNAME | www | cname.vercel-dns.com |
| CNAME | * | cname.vercel-dns.com |

Vercel automatically issues wildcard SSL for `*.sdphub.co.za`.

### Custom Tenant Domains (Future)

Tenants may bring own domains (e.g., `lmis.ndzalama.co.za`):
1. Tenant adds CNAME to Vercel
2. Admin adds domain via Vercel API
3. Platform resolves tenant from domain mapping table
4. Cookie scoped to custom domain root

---

## 6. Status — DONE

**Multi-Tenant Infrastructure (Completed 2026-12-17):**
- ✅ **Tenant model** in schema with branding fields (`primaryColor`, `secondaryColor`, `logoUrl`, `tagline`, `name`, `slug`, `domain`, SETA numbers)
- ✅ **TenantId references** on User, Qualification, Application, Enrollment, Cohort, HostEmployer, Post, NewsletterSubscriber, ContactInquiry
- ✅ **Subdomain extraction** in proxy (`src/proxy.ts`)
- ✅ **Tenant resolution** utility (`src/lib/tenant.ts`) with `getTenant()`, `getTenantSlug()`, `requireTenant()`, `isRootDomain()`
- ✅ **Conditional homepage** routing (SDPHUB marketing vs tenant)
- ✅ **SDPHUB marketing page** (`src/app/(public)/page-sdphub.tsx`)
- ✅ **Tenant homepage template** (`src/app/(public)/page-tenant.tsx`) — Ndzalama serves as Template 1 for database-driven rendering pattern
- ✅ **Local dev setup** documented (`docs/SUBDOMAIN_LOCALHOST_SETUP.md`)
- ✅ **Environment variables** (`TENANT_SLUG`, `ROOT_DOMAIN`)

**Architecture Note:** Tenant sites are **dynamically populated from the database** at request time, not static templates. The Ndzalama implementation establishes the pattern that future tenants will follow — all branding, content, courses, and posts filtered by `tenantId` and rendered from database queries.

**Core Platform:**
- ✅ NextAuth v5 with dual-email login (email + orgEmail)
- ✅ JWT session strategy with role claim
- ✅ Prisma 6 schema with NLRD/SETA fields
- ✅ RBAC enum (11 roles)
- ✅ Route groups: (public), (auth), (dashboard), learn
- ✅ Public/LMS experience boundary (distinct headers)
- ✅ Learner dashboard shell (`/learn/dashboard`)
- ✅ TypeScript strict mode, lint/build green

---

## 7. Status — IN PROGRESS

**Data Layer Tenant-Awareness:**
- ⏳ Run Prisma migration (`add_multitenant_support` - schema staged, not applied)
- ⏳ Update seed data (create Tenant records for `ndzalama`, `example`)
- ⏳ Update all data fetching to filter by `tenantId` (courses, applications, posts, etc.)
- ⏳ Update layouts/headers to **dynamically load tenant branding from database** at request time
- ⏳ Scope auth flows to tenant (login → tenant-specific users only)

**Key Principle:** All tenant sites are **database-driven and dynamically populated** at request time from the `tenants` table. The current `page-tenant.tsx` (Ndzalama style) serves as **Template 1** — the reference implementation that will fetch and render tenant-specific data. Future tenants will follow this same pattern, with tenant branding, courses, posts, and all content pulled from the database filtered by `tenantId`.

---

## 8. Status — ROADMAP

Ordered by priority:

### Phase 1: Complete Multi-Tenant Layer

1. **Apply Prisma migration** (`add_multitenant_support`)
2. **Seed tenant data** (Tenant records + associate existing data)
3. **Tenant-aware queries** (filter all reads/writes by `tenantId`)
4. **Dynamic branding** (load tenant config in layouts/headers)
5. **Tenant-scoped auth** (login only authenticates tenant's users)
6. **Postgres RLS policies** (row-level security for tenant isolation)
7. **Reserved slug validation** (provisioning flow)
8. **Custom domain support** (domain → tenant mapping table)

### Phase 2: Schema Hardening

1. **NLRD validation** (StatsSA dropdowns, field validation)
2. **Enrollment workflow** (status transitions, lifecycle hooks)
3. **Intervention model** (Learnership, Skills Programme, Apprenticeship, Internship)
4. **AssessorRegistry CRUD** (admin UI for SETA-registered assessors)
5. **Billing stubs** (Invoice, Payment, PaymentWebhookEvent, PaymentProvider enum)

### Phase 3: Admin — Programme & Curriculum Builder

1. Qualification CRUD (create/edit/archive)
2. Module builder (KM/PM/WM structure)
3. Topic/Lesson hierarchy (drag-drop ordering)
4. Assessment task builder (FISA, formative, summative)
5. Resource attachments (PDF, video, slides, links)

### Phase 4: Admin — Application & Enrollment Pipeline

1. Application inbox (review, verify documents)
2. Dossier verification (ID, Matric, POPIA consent)
3. Invoicing workflow (generate, send, reconcile)
4. Cohort assignment (learner → roster)
5. Enrollment status transitions

### Phase 5: Admin — Cohort Manager

1. Cohort CRUD (schedule, assign facilitators)
2. Attendance registers (daily/session capture)
3. Facilitator resources (guides, slides)
4. Learner progress tracking (completion percentage)
5. Cohort reports (attendance, at-risk learners)

### Phase 6: LMS — Assessment, PoE & Moderation

1. Learner PoE submission (file upload, checklist)
2. Assessor rubric marking (C/NYC, feedback)
3. Remediation workflow (resubmission)
4. Moderator sampling (10-20% QA)
5. Digital signatures
6. Certificate generation (SHA-256 QR verification)

### Phase 7: Billing & Payments

1. Payfast integration (primary)
2. Stitch evaluation (instant EFT, under consideration)
3. Webhook handler (signature verify, reconcile)
4. Provider-agnostic schema
5. Invoice admin (manual/batch, overdue tracking)

### Phase 8: Public Site Content (Parked)

- Dynamic blog/news
- SEO optimization
- Newsletter subscriptions
- Contact inquiry inbox

---

## 9. Conventions

### Code Quality

- **No new npm dependencies** without approval
- **TypeScript strict mode** always
- **`npm run lint && npm run build`** must pass green before commit
- **Server actions** return `{ok: boolean, error?: string, id?: string}` + `revalidatePath`
- **AuditLog** on every mutation (who, what, when, before/after)
- **Dark mode parity** for all UI

### Branding

- **Brand tokens from config,** never hard-coded
- **Tenant config** from DB (`tenants.primaryColor`, `tenants.logoUrl`)
- **Fallback** to defaults if tenant not found

### Database

- **Never rename Prisma models** without coordinated refactor
- **One migration per logical change** (atomic, reversible)
- **Raw SQL** in `migrations/` for Neon direct deploy
- **Test migrations** in dev before prod

### Git

- **Commit format:** `feat(scope): description`, `fix(scope): description`, `chore(scope): description`
- **Scope examples:** `auth`, `admin`, `lms`, `billing`, `tenant`, `docs`
- **Branch naming:** `feat/feature-name`, `fix/bug-name`, `chore/task-name`

### Critical Rule: Ndzalama Must Not Break

**Ndzalama Training** (ETDP SETA `ETDP0204`, SAQA ODETDP `50334`) is the **first tenant** and reference implementation. Any change affecting Ndzalama requires:
1. Backward compatibility, OR
2. Explicit migration path, OR
3. Review/approval before merge

---

## 10. Docs Index

- **[README.md](./README.md)** — Quickstart, installation
- **[AGENTS.md](./AGENTS.md)** — This file (canonical context)
- **[CLAUDE.md](./CLAUDE.md)** — Condensed top-10 rules
- **[docs/SUBDOMAIN_LOCALHOST_SETUP.md](./docs/SUBDOMAIN_LOCALHOST_SETUP.md)** — Local subdomain testing guide
- **[docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md](./docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md)** — NLRD/SETA requirements reference
- **[docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md](./docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md)** — Curriculum builder spec
- **[prisma/schema.prisma](./prisma/schema.prisma)** — Database schema

---

**Last Updated:** December 17, 2026  
**Status:** Multi-tenant homepage routing complete, data layer migration pending
