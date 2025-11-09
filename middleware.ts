
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from './lib/auth/jwt';

export function middleware(request: NextRequest) {
  // Development bypass: if a special header matches DEV_BYPASS_TOKEN, allow
  // bypassing JWT verification and inject user id/role into headers.
  // This is only for local testing. Ensure DEV_BYPASS_TOKEN is set in .env
  // and do NOT use in production.
  const devBypass = request.headers.get('x-dev-bypass');
  const devUserId = request.headers.get('x-dev-user-id');
  const devUserRole = request.headers.get('x-dev-user-role');
  // Allow a fallback dev token if DEV_BYPASS_TOKEN is not set in env.
  const expectedBypass = process.env.DEV_BYPASS_TOKEN || 'dev-bypass-token';
  if (devBypass && devBypass === expectedBypass) {
    const requestHeaders = new Headers(request.headers);
    if (devUserId) requestHeaders.set('x-user-id', devUserId);
    if (devUserRole) requestHeaders.set('x-user-role', devUserRole);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }
  // If DEV_SKIP_OTP is enabled for local development, inject a default
  // user id and role so protected routes work without tokens.
  // This makes it very easy to hit protected endpoints while developing.
  const devSkipOtp = process.env.DEV_SKIP_OTP === 'true';
  if (devSkipOtp) {
    const requestHeaders = new Headers(request.headers);
    // If the client provided dev impersonation headers prefer them, else fall back to env defaults
    const defaultDevUserId = process.env.DEV_USER_ID_DEFAULT || '1';
    const defaultDevUserRole = process.env.DEV_USER_ROLE_DEFAULT || 'PATIENT';
    if (!requestHeaders.get('x-user-id')) requestHeaders.set('x-user-id', defaultDevUserId);
    if (!requestHeaders.get('x-user-role')) requestHeaders.set('x-user-role', defaultDevUserRole);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }
  // Get token from Authorization header
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  // Protected routes
  const protectedPaths = [
    '/api/v1/patients',
    '/api/v1/doctors',
  ];

  const isProtectedRoute = protectedPaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtectedRoute) {
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const payload = verifyAccessToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid or expired token', code: 'INVALID_TOKEN' },
        { status: 401 }
      );
    }

    // Add user info to request headers for API routes to use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId.toString());
    requestHeaders.set('x-user-role', payload.role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/v1/:path*'],
};
