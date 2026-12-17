# SDP Hub — Agent Context & Repository Guide

**Product:** SDP Hub (Skills Development Provider Hub)  
**Platform Domain:** `sdphub.co.za` (production)  
**Campaign Domain:** `sdpgo.co.za` (marketing redirects)  
**Package:** `sdphub`  
**Repository:** `sdp-platform`

SDP Hub is the multi-tenant operating system for South African Skills Development Providers, unifying LMIS (Learner & Labour Market Information System), LMS (Learning Management System), and public portal functionality into a single Next.js platform. Each tenant receives a dedicated subdomain (`{slug}.sdphub.co.za`) with functional routing via subdomains like `auth.`, `apply.`, `admin.`, `learn.`, and `lmis.`.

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

### Single Repository, Two Deployment Modes

**Mode 1: Dedicated (Current Implementation)**
- One Vercel project per client
- Configuration from `deployments/<slug>/branding.json` (when present)
- Cookie domain scoped to deployment root (e.g., `.ndzalama.co.za`)
- Database per tenant OR shared with tenant discriminator column
- Example: Ndzalama Training (`deployments/ndzalama/`, domains `ndzalama.co.za` / `ndzalama.org.za`)

**Mode 2: SaaS Multi-Tenant (Roadmap, Not Yet Built)**
- Single Vercel project serves all tenants
- Tenant resolved from `Host` header subdomain pattern `{slug}.sdphub.co.za`
- Configuration from `tenants` table JSONB column
- Shared Neon database with Postgres Row-Level Security (RLS)
- Cookie scoped to tenant subtree `.{slug}.sdphub.co.za` (NEVER platform root)
- Reserved slug validation at provisioning

### Route Groups

```
src/app/
  layout.tsx                     # Root: fonts, html, body only — no nav
  (public)/
    layout.tsx                   # PublicHeader + PublicFooter
    page.tsx                     # Public homepage at /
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

### Subdomain Overlay Middleware (Roadmap)

When implemented, middleware will inspect `Host` header and internally route functional subdomains:

- `auth.{tenant}.sdphub.co.za` → `/login`, `/register`
- `apply.{tenant}.sdphub.co.za` → `/apply`
- `admin.{tenant}.sdphub.co.za` → `/admin/**`
- `learn.{tenant}.sdphub.co.za` → `/learn/**`
- `lmis.{tenant}.sdphub.co.za` → `/admin/**` (LMIS = admin operations)

Legacy path-based routing (`/{tenant}/learn`) will be preserved during transition.

### Config-Driven Branding

- **Template defaults:** `config/institution.json`, `config/branding.json` (when created)
- **Deployment overrides:** `deployments/<slug>/branding.json` (deep-merged if present)
- **SaaS mode:** `tenants.branding` JSONB column (future)
- **Never hard-code brand tokens:** logo URLs, colors, institution name, domains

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
| **MODERATOR** | `/dashboard/moderator** | QA sampling (10-20%), moderation reports |
| **SME_MENTOR** | `/dashboard/mentor` | Workplace practical oversight, logbook verification |
| **HOST_EMPLOYER** | `/dashboard/employer` | Sponsored learner monitoring, SDL progress |
| **LEARNER** | `/learn/dashboard` | Course modules, PoE uploads, results, certificates |
| **PROSPECTIVE_LEARNER** | Public | Browse, apply, verify credentials |

**Middleware RBAC** (when implemented): Next.js middleware inspects session JWT `role` claim and enforces route access. Unauthorized requests redirect to `/login`.

---

## 4. Folder Structure

```
sdp-platform/
├── .kiro/                             # Kiro IDE config (hooks, steering, agents)
├── docs/                              # Documentation & reference materials
│   ├── NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md
│   ├── ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md
│   ├── IMPLEMENTATION_GUIDE.md
│   ├── PROJECT_SCAN_2026-10-10.md
│   └── courses/                       # Course content (facilitator/learner guides)
├── migrations/                        # Raw SQL migration files
├── prisma/
│   ├── schema.prisma                  # Prisma schema (PostgreSQL, RBAC models)
│   └── migrations/                    # Prisma-managed migration history
├── public/
│   └── images/                        # Static assets
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout
│   │   ├── globals.css                # Global styles (Tailwind entry)
│   │   ├── (public)/                  # Public marketing site (no auth)
│   │   │   ├── layout.tsx             # PublicHeader + PublicFooter
│   │   │   ├── page.tsx               # Homepage
│   │   │   ├── about/, courses/, apply/, contact/, verify/, ...
│   │   ├── (auth)/                    # Authentication pages
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── learn/                     # LMS Experience
│   │   │   ├── layout.tsx             # LearnHeader + LMS shell
│   │   │   ├── page.tsx               # LMS landing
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
│   │   │   ├── learn-header.tsx       # LMS header (links to /learn)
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
├── AGENTS.md                          # This file
├── CLAUDE.md                          # Condensed agent rules
└── README.md                          # Public-facing quickstart
```

---

## 5. Domain Strategy

### Production Platform

**Primary:** `sdphub.co.za`  
**Campaign:** `sdpgo.co.za` (301 redirects to `sdphub.co.za` where appropriate)

### Tenant Subdomain Pattern

`{slug}.sdphub.co.za` where `{slug}` is the tenant identifier (e.g., `ndzalama.sdphub.co.za`).

**Functional subdomains per tenant:**
- `auth.{slug}.sdphub.co.za` → authentication flows
- `apply.{slug}.sdphub.co.za` → application intake
- `admin.{slug}.sdphub.co.za` → admin/LMIS operations
- `learn.{slug}.sdphub.co.za` → LMS delivery
- `lmis.{slug}.sdphub.co.za` → alias to admin

### Reserved Slugs

The following slugs are reserved and cannot be used as tenant identifiers:

`www`, `app`, `admin`, `api`, `auth`, `mail`, `billing`, `portal`, `dev`, `staging`, `support`, `status`, `blog`, `cdn`, `static`, `docs`, `help`, `legal`, `signup`, `login`, `learn`, `lmis`, `apply`, `dashboard`, `finance`, `mentor`, `assessor`, `moderator`, `facilitator`, `employer`

### DNS Configuration (AfriHost)

Wildcard CNAME records pointing to Vercel:

| Type | Host | Value |
|------|------|-------|
| CNAME | @ | cname.vercel-dns.com |
| CNAME | www | cname.vercel-dns.com |
| CNAME | * | cname.vercel-dns.com |

Vercel automatically issues wildcard SSL certificates for `*.sdphub.co.za`.

### Custom Tenant Domains (Future)

Tenants may bring their own domains (e.g., `ndzalama.co.za`). This requires:
1. Tenant adds CNAME pointing to Vercel
2. Admin adds domain to Vercel project via API
3. Platform resolves tenant from domain mapping table
4. Cookie domain scoped to custom domain root

---

## 6. Status — DONE

Based on current codebase verification:

- ✅ **NextAuth v5** configured (`src/auth.ts`) with Credentials provider
- ✅ **Dual-email login** (personal `email` + organizational `orgEmail`)
- ✅ **JWT session strategy** with role claim in token
- ✅ **Prisma 6 schema** fully defined with NLRD/SETA compliance fields
- ✅ **RBAC enum** (11 roles: SUPER_ADMIN, ADMIN, REGISTRAR, FINANCE_OFFICER, FACILITATOR, ASSESSOR, MODERATOR, SME_MENTOR, HOST_EMPLOYER, LEARNER, PROSPECTIVE_LEARNER)
- ✅ **Route groups** `(public)`, `(auth)`, `(dashboard)` implemented
- ✅ **LMS route split** `/learn/**` with dedicated layout and LearnHeader
- ✅ **Public/LMS experience boundary** enforced via distinct layouts and headers
- ✅ **Learner dashboard shell** at `/learn/dashboard` with LearnDashboardSidebar
- ✅ **Template config scaffolding** (structure exists, files not yet created)
- ✅ **TypeScript strict mode** enabled, build/lint clean

---

## 7. Status — ROADMAP

Ordered by priority:

### Phase 1: Multi-Tenant Infrastructure (Not Yet Started)

1. **Tenants table** with JSONB branding column
2. **Tenant resolution** middleware (inspect Host header, resolve slug)
3. **RLS tenant isolation** (Postgres Row-Level Security policies)
4. **Tenant-aware cookie scoping** (`.{slug}.sdphub.co.za`, never `.sdphub.co.za` root)
5. **Reserved slug validation** at provisioning
6. **Tenant provisioning flow** (admin UI + server action)
7. **Domain mapping table** for custom domains (future)

### Phase 2: Schema Hardening

1. **NLRD intake fields** (all statutory demographics present, needs validation)
2. **Enrollment model** (defined, needs workflow implementation)
3. **Intervention stub** (Learnership, Short Skills, Apprenticeship, Internship types)
4. **AssessorRegistry** (defined, needs admin CRUD)
5. **Billing stubs:**
   - `Invoice` (defined)
   - `Payment` (defined)
   - `PaymentWebhookEvent` (defined)
   - `PaymentProvider` enum (PAYFAST, STITCH, PAYSHARP, MANUAL_EFT)

### Phase 3: Admin — Programme & Curriculum Builder

1. **Qualification CRUD** (create, edit, archive programmes)
2. **Module builder** (KM/PM/WM structure)
3. **Topic/Lesson hierarchy** (drag-drop ordering)
4. **Assessment task builder** (FISA, formative, summative)
5. **Resource attachments** (PDF, video, slides, links)

### Phase 4: Admin — Application & Enrollment Pipeline

1. **Application inbox** (review, verify documents)
2. **Dossier verification** (ID, Matric, POPIA consent)
3. **Invoicing workflow** (generate, send, reconcile)
4. **Cohort assignment** (learner → cohort roster)
5. **Enrollment status transitions** (APPLIED → ENROLLED → ACTIVE → COMPETENT_CERTIFIED)

### Phase 5: Admin — Cohort Manager

1. **Cohort CRUD** (create, schedule, assign facilitators)
2. **Attendance registers** (daily/session capture)
3. **Facilitator resources** (guides, slides per module)
4. **Learner progress tracking** (module completion percentage)
5. **Cohort reports** (attendance summary, at-risk learners)

### Phase 6: LMS — Assessment, PoE & Moderation Engine

1. **Learner PoE submission** (file upload, evidence checklist)
2. **Assessor rubric marking** (C/NYC, score, feedback)
3. **Remediation workflow** (NYC → resubmission)
4. **Moderator sampling** (10-20% QA, decision: UPHELD/OVERTURNED)
5. **Digital signature capture** (assessor/moderator sign-off)
6. **Certificate generation** (SHA-256 hash for QR verification)

### Phase 7: Billing & Payments

1. **Payfast integration** (primary provider, payment page redirect)
2. **Stitch evaluation** (instant EFT, debit orders, under consideration)
3. **Webhook handler** (verify signature, reconcile payment → invoice)
4. **Provider-agnostic schema** (switch providers without schema change)
5. **Invoicing admin** (manual/batch invoices, overdue tracking)

### Phase 8: Public Site Content Plan (Parked)

- Dynamic blog/news engine (Post model exists)
- SEO optimization (metadata, sitemaps)
- Newsletter subscriptions (NewsletterSubscriber model exists)
- Contact inquiry inbox (ContactInquiry model exists)

---

## 8. Conventions

### Code Quality

- **No new npm dependencies** without explicit approval (keep bundle lean)
- **TypeScript strict mode** always enabled
- **`npm run lint && npm run build`** must pass green before commit
- **Server actions return** `{ok: boolean, error?: string, id?: string}`
- **Revalidate paths** after mutations (`revalidatePath`)
- **AuditLog on every mutation** (who, what, when, before/after state)
- **Dark mode parity** for all new UI (respect system preference)

### Branding

- **Brand tokens from config** (never hard-code colors, logos, institution name)
- **Template defaults** in `config/institution.json` (when created)
- **Deployment overrides** in `deployments/<slug>/branding.json` (when present)
- **SaaS mode** from `tenants.branding` JSONB (future)

### Database

- **Never rename Prisma models** referenced elsewhere without coordinated refactor
- **One migration per logical change** (atomic, reversible)
- **Raw SQL migrations** in `migrations/` for Neon direct deploy
- **Test migrations** in dev before production

### Git

- **Commit format:** `feat(scope): description`, `fix(scope): description`, `chore(scope): description`
- **Scope examples:** `auth`, `admin`, `lms`, `billing`, `tenant`, `docs`
- **Branch naming:** `feat/feature-name`, `fix/bug-name`, `chore/task-name`
- **PR titles:** Match commit convention (auto-squashed)

### Critical Rule: Ndzalama Must Not Break

**Ndzalama Training** (`deployments/ndzalama/`, domains `ndzalama.co.za` / `ndzalama.org.za`, ETDP SETA `ETDP0204`, SAQA ODETDP `50334`) is the **first dedicated deployment** and reference implementation. Any platform-level change that could affect Ndzalama's production operation must:

1. Be backward-compatible, OR
2. Include migration path for Ndzalama config, OR
3. Be explicitly reviewed and approved before merge

Ndzalama config files in `deployments/ndzalama/` must remain byte-identical (except comments) unless explicitly updating Ndzalama itself.

---

## 9. Docs Index

- **[README.md](./README.md)** — Public-facing quickstart, installation, folder structure
- **[AGENTS.md](./AGENTS.md)** — This file (canonical agent context)
- **[CLAUDE.md](./CLAUDE.md)** — Condensed top-10 rules for quick reference
- **[docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md](./docs/NDZALAMA_SYSTEM_BLUEPRINT_AND_SCHEMA.md)** — Original Ndzalama system blueprint (reference for NLRD/SETA requirements)
- **[docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md](./docs/ADMIN_CURRICULUM_BUILDER_IMPLEMENTATION.md)** — Programme/curriculum builder spec
- **[docs/IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md)** — UI redesign & LMIS functional enhancements guide
- **[docs/PROJECT_SCAN_2026-10-10.md](./docs/PROJECT_SCAN_2026-10-10.md)** — Comprehensive codebase scan (October 2026)
- **[prisma/schema.prisma](./prisma/schema.prisma)** — Database schema (PostgreSQL, RBAC models)
- **[.env](. /.env)** — Environment variables (DO NOT COMMIT SECRETS)

---

**Last Updated:** December 17, 2026  
**Maintained By:** AI Engineering Team  
**Next Review:** On major architectural change or new deployment
