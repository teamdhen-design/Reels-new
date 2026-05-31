import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

// Build a redirect URL that is safe under a basePath. Cloning nextUrl keeps
// the basePath context so Next re-adds it (unlike `new URL(path, req.url)`,
// which would drop the sub-path and send users to the wrong place).
function redirectTo(req: Parameters<Parameters<typeof auth>[0]>[0], pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isLoginPage = req.nextUrl.pathname === "/login";
  const isAuthRoute = req.nextUrl.pathname.startsWith("/api/auth");
  const isApiRoute = req.nextUrl.pathname.startsWith("/api/");

  if (isAuthRoute || isApiRoute) {
    return NextResponse.next();
  }

  if (!isLoggedIn && !isLoginPage) {
    return redirectTo(req, "/login");
  }

  if (isLoggedIn && isLoginPage) {
    const role = (req.auth?.user as { role?: string })?.role;
    // Crew users go to /my-scripts, others go to dashboard
    const target = role === "crew" ? "/my-scripts" : "/";
    return redirectTo(req, target);
  }

  // Role-based route protection for crew users
  if (isLoggedIn) {
    const role = (req.auth?.user as { role?: string })?.role;
    if (role === "crew") {
      const pathname = req.nextUrl.pathname;
      const allowedPaths = ["/my-scripts", "/schedule", "/change-password"];
      const isAllowed = allowedPaths.some((p) => pathname.startsWith(p));

      // Redirect crew from root to /my-scripts
      if (pathname === "/") {
        return redirectTo(req, "/my-scripts");
      }

      if (!isAllowed) {
        return redirectTo(req, "/my-scripts");
      }
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
