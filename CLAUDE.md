# SDP Hub — Quick Agent Rules

**→ Full context: [AGENTS.md](./AGENTS.md)**

## Product Identity

- **Brand:** SDP Hub (Skills Development Provider Hub)
- **Platform domain:** `sdphub.co.za` (tenants: `{slug}.sdphub.co.za`)
- **Campaign domain:** `sdpgo.co.za` (marketing redirects)
- **Package name:** `sdphub` (repo: `sdp-platform`)
- **Definition:** Multi-tenant operating system for South African Skills Development Providers (LMIS + LMS + public portal)

## Critical Facts

1. **Platform modes:**
   - **Dedicated** (current): One Vercel project per client, config from `deployments/<slug>/`, cookie domain = deployment root (`.ndzalama.co.za`)
   - **SaaS** (roadmap): Shared Vercel project, tenant from Host header, config from `tenants` table JSONB, cookie scoped to `.{slug}.sdphub.co.za` (NEVER `.sdphub.co.za` root)

2. **Cookie scoping rule:** In SaaS mode, cookies MUST scope to tenant subtree (`.{slug}.sdphub.co.za`), NEVER platform root (`.sdphub.co.za`). Violating this creates cross-tenant session leakage.

3. **No new npm dependencies** without approval (keep bundle lean).

4. **Lint/build gate:** `npm run lint && npm run build` MUST pass green before commit.

5. **RBAC table (11 roles):**
   - SUPER_ADMIN, ADMIN, REGISTRAR → `/admin`
   - FINANCE_OFFICER → `/dashboard/finance`
   - FACILITATOR → `/dashboard/facilitator`
   - ASSESSOR → `/dashboard/assessor`
   - MODERATOR → `/dashboard/moderator`
   - SME_MENTOR → `/dashboard/mentor`
   - HOST_EMPLOYER → `/dashboard/employer`
   - LEARNER → `/learn/dashboard`
   - PROSPECTIVE_LEARNER → public only

6. **Roadmap head (ordered):**
   1. Multi-tenant layer (tenants table, RLS, tenant-aware cookies, reserved-slug validation, provisioning flow)
   2. Schema hardening (NLRD validation, Enrollment workflow, AssessorRegistry CRUD, billing)
   3. Admin Part 1: programme/curriculum builder
   4. Admin Part 2: application & enrollment pipeline
   5. Admin Part 3: cohort manager
   6. Admin Part 4: assessment/PoE/moderation engine
   7. Billing & payments (Payfast primary, Stitch under evaluation, provider-agnostic schema)

7. **Brand tokens from config:** Never hard-code colors, logos, institution name, domains. Use `config/institution.json` (template defaults), `deployments/<slug>/branding.json` (dedicated mode overrides), or `tenants.branding` JSONB (SaaS mode).

8. **Ndzalama must not break:** Ndzalama Training (`deployments/ndzalama/`, `ndzalama.co.za` / `ndzalama.org.za`, ETDP SETA `ETDP0204`, SAQA ODETDP `50334`) is the first dedicated deployment and reference implementation. Any platform change affecting Ndzalama requires backward compatibility OR explicit migration path OR review/approval before merge. Ndzalama config files stay byte-identical (except comments) unless explicitly updating Ndzalama.

9. **Tech stack:** Next.js 16 App Router, TS5, Tailwind v4, Prisma 6 + Neon, NextAuth v5 (`src/auth.ts`), RHF+Zod, TanStack Query v5, Vercel.

10. **Experience boundaries:** Public (`/`) and LMS (`/learn/**`) are distinct experiences with their own headers and internal navigation. Public-site learner CTA: signed-in learners → `/learn/dashboard`, guests → `/learn`. LMS home is `/learn`; only an explicit "Back to public home" action links to `/`. Admin operations use `/admin/**` and dashboard shell. No admin/LMS navigation through public home.

## Reserved Slugs

Cannot be used as tenant identifiers in SaaS mode:

`www`, `app`, `admin`, `api`, `auth`, `mail`, `billing`, `portal`, `dev`, `staging`, `support`, `status`, `blog`, `cdn`, `static`, `docs`, `help`, `legal`, `signup`, `login`, `learn`, `lmis`, `apply`, `dashboard`, `finance`, `mentor`, `assessor`, `moderator`, `facilitator`, `employer`

## DNS (AfriHost)

Wildcard CNAME `*` → `cname.vercel-dns.com` (plus `@` and `www`). Vercel issues wildcard SSL for `*.sdphub.co.za`.

## Docs

- [AGENTS.md](./AGENTS.md) — Full context
- [README.md](./README.md) — Quickstart
- [docs/**](./docs/) — System blueprints, implementation guides

---

**Last Updated:** December 17, 2026
