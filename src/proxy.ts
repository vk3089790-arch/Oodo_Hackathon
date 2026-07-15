import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected paths definition
const PROTECTED_PATHS = ['/dashboard', '/assets', '/bookings', '/maintenance', '/audit', '/reports', '/notifications', '/ai'];
const ROLE_RESTRICTED_PATHS = {
  '/audit': ['ADMIN', 'DEPARTMENT_HEAD'],
  '/ai': ['ADMIN', 'DEPARTMENT_HEAD'],
  '/reports': ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'],
  '/maintenance': ['ADMIN', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'],
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if target is a protected path
  const isProtected = PROTECTED_PATHS.some(path => pathname.startsWith(path));
  
  if (isProtected) {
    // Read session cookie
    const sessionCookie = request.cookies.get('assetflow-session');
    
    if (!sessionCookie) {
      // Not authenticated, redirect to login
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Decode user role from session cookie value
      const sessionValue = decodeURIComponent(sessionCookie.value);
      const [, role] = sessionValue.split(':');

      // Check role restrictions
      const restrictedEntries = Object.entries(ROLE_RESTRICTED_PATHS);
      for (const [path, allowedRoles] of restrictedEntries) {
        if (pathname.startsWith(path)) {
          if (!allowedRoles.includes(role)) {
            // Role not authorized, redirect to main dashboard with warning
            const dashboardUrl = new URL('/dashboard', request.url);
            dashboardUrl.searchParams.set('error', 'unauthorized_role');
            return NextResponse.redirect(dashboardUrl);
          }
        }
      }
    } catch (e) {
      // Fail-secure: clear session and redirect to login if session parsing fails
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('assetflow-session');
      return response;
    }
  }

  // Redirect authenticated users away from auth pages
  if (pathname === '/login' || pathname === '/') {
    const sessionCookie = request.cookies.get('assetflow-session');
    if (sessionCookie) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Apply proxy to all app routes except static, assets, and api
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
