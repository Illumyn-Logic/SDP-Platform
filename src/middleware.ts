import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/auth";

const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "sdphub.co.za";

export default auth((req) => {
  const url = req.nextUrl.clone();
  const hostname = req.headers.get("host") || "";
  
  // Extract subdomain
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
  
  // Set tenant header for server components to read
  const response = NextResponse.next();
  
  if (subdomain && subdomain !== "www") {
    response.headers.set("x-tenant-slug", subdomain);
  }
  
  // ========================================================================
  // RBAC ROUTE PROTECTION (Existing Logic)
  // ========================================================================
  
  const session = req.auth;
  const isAuthPage = url.pathname.startsWith("/login") || url.pathname.startsWith("/register");
  const isPublicPage = url.pathname === "/" || 
                        url.pathname.startsWith("/courses") ||
                        url.pathname.startsWith("/about") ||
                        url.pathname.startsWith("/contact") ||
                        url.pathname.startsWith("/apply") ||
                        url.pathname.startsWith("/verify") ||
                        url.pathname.startsWith("/posts") ||
                        url.pathname.startsWith("/accreditation-services") ||
                        url.pathname.startsWith("/faq") ||
                        url.pathname.startsWith("/privacy-policy") ||
                        url.pathname.startsWith("/terms-of-use") ||
                        url.pathname.startsWith("/why-choose-us") ||
                        url.pathname.startsWith("/thank-you");
  
  // Allow public pages and auth pages
  if (isPublicPage || isAuthPage) {
    return response;
  }
  
  // Redirect to login if not authenticated
  if (!session?.user) {
    const loginUrl = url.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("callbackUrl", url.pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // Role-based access control
  const userRole = session.user.role;
  
  // Admin routes
  if (url.pathname.startsWith("/admin")) {
    const allowedRoles = ["SUPER_ADMIN", "ADMIN", "REGISTRAR"];
    if (!allowedRoles.includes(userRole)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }
  
  // Dashboard routes by role
  if (url.pathname.startsWith("/dashboard/finance") && userRole !== "FINANCE_OFFICER") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  if (url.pathname.startsWith("/dashboard/facilitator") && userRole !== "FACILITATOR") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  if (url.pathname.startsWith("/dashboard/assessor") && userRole !== "ASSESSOR") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  if (url.pathname.startsWith("/dashboard/moderator") && userRole !== "MODERATOR") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  if (url.pathname.startsWith("/dashboard/mentor") && userRole !== "SME_MENTOR") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  if (url.pathname.startsWith("/dashboard/employer") && userRole !== "HOST_EMPLOYER") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  // Learner portal
  if (url.pathname.startsWith("/learn") && userRole !== "LEARNER" && userRole !== "PROSPECTIVE_LEARNER") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  
  return response;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|.*\\..*).*)"],
};
