# Testing SDP Hub Multi-Tenant Locally

This guide explains how to test the multi-tenant setup on your local machine.

## Three Ways to Test

### Option 1: Root Domain (SDPHUB Marketing)

**URL:** `http://localhost:3000`

**Setup:** Ensure `.env` or `.env.local` has:
```env
TENANT_SLUG=
```

**Expected:** Shows SDPHUB marketing homepage (blue/green professional SaaS site)

---

### Option 2: Tenant via Environment Variable

**URL:** `http://localhost:3000`

**Setup:** In `.env` or `.env.local`, set:
```env
TENANT_SLUG=ndzalama
```

**Expected:** Shows Ndzalama tenant homepage (green forest theme with Ndzalama branding)

---

### Option 3: Tenant via Subdomain (Recommended for Full Testing)

**URL:** `http://ndzalama.localhost:3000`

**Setup:**

#### Windows (PowerShell as Administrator)

1. Open `C:\Windows\System32\drivers\etc\hosts` in Notepad (as Administrator)
2. Add this line:
   ```
   127.0.0.1    ndzalama.localhost
   ```
3. Save and close
4. Clear DNS cache:
   ```powershell
   ipconfig /flushdns
   ```

#### macOS / Linux

1. Edit hosts file:
   ```bash
   sudo nano /etc/hosts
   ```
2. Add this line:
   ```
   127.0.0.1    ndzalama.localhost
   ```
3. Save (Ctrl+O, Enter, Ctrl+X)
4. Clear DNS cache:
   
   **macOS:**
   ```bash
   sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
   ```
   
   **Linux:**
   ```bash
   sudo systemd-resolve --flush-caches
   ```

#### Test the Setup

1. Start your dev server:
   ```bash
   npm run dev
   ```

2. Visit both URLs:
   - `http://localhost:3000` → Should show SDPHUB marketing
   - `http://ndzalama.localhost:3000` → Should show Ndzalama tenant site

---

## How It Works

1. **Middleware** (`src/middleware.ts`) extracts subdomain from hostname
2. If subdomain exists (e.g., "ndzalama"), it sets `x-tenant-slug` header
3. **Tenant utility** (`src/lib/tenant.ts`) reads header or `TENANT_SLUG` env
4. **Homepage router** (`src/app/(public)/page.tsx`) checks if root domain:
   - Root → `page-sdphub.tsx` (SDPHUB marketing)
   - Tenant → `page-tenant.tsx` (Ndzalama homepage)

---

## Troubleshooting

### "Site can't be reached" for ndzalama.localhost

- **Cause:** Hosts file not updated or DNS cache not flushed
- **Fix:** Follow setup steps above, restart browser

### Both URLs show the same page

- **Cause:** Middleware or tenant resolution not working
- **Fix:** 
  1. Check `.env` has `TENANT_SLUG=` (empty)
  2. Restart dev server: `npm run dev`
  3. Check browser console for errors

### TypeScript errors

- **Cause:** Schema changes not yet migrated to database
- **Fix:** 
  ```bash
  npx prisma generate
  ```
  (Don't migrate yet - schema changes are staged but not applied)

---

## Production Domains

Once deployed to Vercel:

- **SDPHUB Marketing:** `https://sdphub.co.za`
- **Ndzalama Tenant:** `https://ndzalama.sdphub.co.za`
- **Custom Domain (future):** `https://ndzalama.co.za` (points to Ndzalama tenant)

Wildcard DNS (`*.sdphub.co.za`) handled by AfriHost CNAME → `cname.vercel-dns.com`.
