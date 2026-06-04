import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicRoutes = ['/login', '/register', '/'];
const protectedRoutes = ['/dashboard'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get token from cookies or headers
  const token = request.cookies.get('access_token')?.value;
  
  console.log(`[Middleware] Path: ${pathname}, Has Token: ${!!token}`);

  // Public routes - allow access
  if (publicRoutes.includes(pathname)) {
    // If user is already logged in, redirect to dashboard
    if (token) {
      console.log('[Middleware] User logged in, redirecting to /dashboard');
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // Protected routes - require token
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!token) {
      console.log('[Middleware] No token, redirecting to /login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('[Middleware] Token valid, allowing access');
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
