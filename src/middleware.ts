// src/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode("SUSTAINABITE_SUPER_SECRET_KEY_2025");

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get('session')?.value;

  // Define routes by role and authentication status
  const guestRoutes = ['/login', '/register'];
  const userRoutes = ['/dashboard', '/inventory', '/resources', '/profile'];
  const adminRoutes = ['/admin']; // Add any other admin-specific routes

  let sessionPayload: any = null;
  if (sessionToken) {
    try {
      const { payload } = await jwtVerify(sessionToken, SECRET_KEY, { algorithms: ['HS256'] });
      sessionPayload = payload;
    } catch (error) {
      // Invalid token, clear it and redirect to login
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session');
      return response;
    }
  }

  const isLoggedIn = !!sessionPayload;
  const userRole = sessionPayload?.role;

  // 1. Redirect logged-in users from guest pages
  if (isLoggedIn && guestRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 2. Protect user routes
  if (!isLoggedIn && (userRoutes.some(p => pathname.startsWith(p)) || adminRoutes.some(p => pathname.startsWith(p)))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. Protect admin routes from non-admin users
  if (isLoggedIn && userRole !== 'ADMIN' && adminRoutes.some(p => pathname.startsWith(p))) {
    // User is logged in but not an admin, show a forbidden error page.
    return NextResponse.rewrite(new URL('/error/403', request.url));
  }

  // Allow the request to continue
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - error (our custom error pages)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|error).*)',
  ],
}