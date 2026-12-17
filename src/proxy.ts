import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "sdphub.co.za";

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const hostname = request.headers.get("host") || "";
  
  // ========================================================================
  // MULTI-TENANT: Extract subdomain and set x-tenant-slug header
  // ========================================================================
  
  const parts = hostname.split(".");
  let subdomain = "";
  
  if (hostname.includes("localhost")) {
    // Dev: ndzalama.localhost:3000
    if (parts.length > 1 && parts[0] !== "localhost") {
      subdomain = parts[0];
    }
  } else if (hostname.endsWith(ROOT_DOMAIN)) {
    // Prod: ndzalama.sdphub.co.za
    if (parts.length > 2) {
      subdomain = parts[0];
    }
  } else {
    // Custom domain: ndzalama.co.za
    // Could be a tenant custom domain - leave subdomain empty for now
    // The getTenant() function will handle custom domain lookup
  }
  
  // Create response with tenant header
  const response = NextResponse.next();
  
  if (subdomain && subdomain !== "www") {
    response.headers.set("x-tenant-slug", subdomain);
  }
  
  // ========================================================================
  // AUTH: Get session token
  // ========================================================================
  
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  });

  const isLoggedIn = !!token;
  const userRole = token?.role as string | undefined;

  // 👀 DEBUG: Watch your terminal to see the proxy intercept requests
  console.log(`[Proxy] ${pathname} | Tenant: ${subdomain || "root"} | Logged In: ${isLoggedIn} | Role: ${userRole || "None"}`);

  // ========================================================================
  // 1. Legacy redirects (apply before other checks)
  // ========================================================================
  
  if (pathname === "/apply") {
    console.log(`♻️ [Proxy] Legacy redirect: ${pathname} → /register`);
    return NextResponse.redirect(new URL("/register", nextUrl));
  }
  if (pathname === "/learner" || pathname.startsWith("/learner/")) {
    console.log(`♻️ [Proxy] Legacy redirect: ${pathname} → /learn/dashboard`);
    return NextResponse.redirect(new URL("/learn/dashboard", nextUrl));
  }
  // Consolidate all login pages to /login
  if (pathname === "/learn/login") {
    console.log(`♻️ [Proxy] Consolidating auth: /learn/login → /login`);
    return NextResponse.redirect(new URL("/login", nextUrl));
  }
  if (pathname === "/learn/register") {
    console.log(`♻️ [Proxy] Consolidating auth: /learn/register → /register`);
    return NextResponse.redirect(new URL("/register", nextUrl));
  }

  // ========================================================================
  // 2. Public routes (accessible to everyone)
  // ========================================================================
  
  const publicRoutes = [
    "/",
    "/courses",
    "/posts",
    "/verify",
    "/about",
    "/contact",
    "/schedules",
    "/qualifications",
    "/training-courses",
    "/accreditation-services",
    "/why-choose-us",
    "/faq",
    "/privacy-policy",
    "/terms-of-use",
    "/forgot-password",
    "/thank-you",
    "/learn",
    "/learn/courses",
    "/learn/about",
  ];

  const isPublicRoute =
    publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`)) ||
    pathname.startsWith("/api/auth");

  if (isPublicRoute) {
    return response;
  }

  // ========================================================================
  // 3. Auth pages - redirect if already logged in
  // ========================================================================
  
  const authPages = ["/login", "/register"];
  if (authPages.includes(pathname)) {
    if (isLoggedIn) {
      console.log(`♻️ [Proxy] Already logged in, redirecting to dashboard`);
      const redirectUrl = new URL(getDefaultRoute(userRole), nextUrl);
      const redirectResponse = NextResponse.redirect(redirectUrl);
      
      // Preserve tenant header
      if (subdomain && subdomain !== "www") {
        redirectResponse.headers.set("x-tenant-slug", subdomain);
      }
      
      return redirectResponse;
    }
    return response;
  }

  // ========================================================================
  // 4. Redirect to login if NOT authenticated
  // ========================================================================
  
  if (!isLoggedIn) {
    console.log(`🔒 [Proxy] Unauthenticated, redirecting to /login`);
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ========================================================================
  // 5. ROLE-BASED ACCESS CONTROL (RBAC)
  // ========================================================================
  
  const roleRouteMap: Record<string, string[]> = {
    "/admin/programmes": ["SUPER_ADMIN", "ADMIN", "REGISTRAR"],
    "/admin/modules": ["SUPER_ADMIN", "ADMIN", "REGISTRAR"],
    "/admin": ["SUPER_ADMIN", "ADMIN", "REGISTRAR", "FINANCE_OFFICER"],
    "/dashboard/finance": ["SUPER_ADMIN", "ADMIN", "FINANCE_OFFICER"],
    "/dashboard/facilitator": ["SUPER_ADMIN", "ADMIN", "FACILITATOR"],
    "/dashboard/assessor": ["SUPER_ADMIN", "ADMIN", "ASSESSOR"],
    "/dashboard/moderator": ["SUPER_ADMIN", "ADMIN", "MODERATOR"],
    "/dashboard/mentor": ["SUPER_ADMIN", "ADMIN", "SME_MENTOR"],
    "/dashboard/employer": ["SUPER_ADMIN", "ADMIN", "HOST_EMPLOYER"],
    "/learn/dashboard": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
    "/learn/my-courses": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
    "/learn/assessments": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
    "/learn/certificates": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
    "/learn/profile": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
    "/learn/support": ["LEARNER", "SUPER_ADMIN", "ADMIN"],
  };

  // Check if the requested path matches any restricted prefix
  for (const [routePrefix, allowedRoles] of Object.entries(roleRouteMap)) {
    if (pathname === routePrefix || pathname.startsWith(`${routePrefix}/`)) {
      if (!userRole || !allowedRoles.includes(userRole)) {
        console.log(`🚫 [Proxy] BLOCKED: ${userRole} tried to access ${pathname}`);
        return NextResponse.redirect(new URL(getDefaultRoute(userRole), nextUrl));
      }

      return response;
    }
  }

  return response;
}

function getDefaultRoute(role?: string): string {
  if (!role) return "/login";
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "REGISTRAR":
    case "FINANCE_OFFICER":
      return "/admin";
    case "FACILITATOR":
      return "/facilitator";
    case "ASSESSOR":
      return "/assessor";
    case "MODERATOR":
      return "/moderator";
    case "SME_MENTOR":
      return "/mentor";
    case "HOST_EMPLOYER":
      return "/employer";
    case "LEARNER":
      return "/learn/dashboard";
    default:
      return "/";
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|.*\\..*).*)"],
};
