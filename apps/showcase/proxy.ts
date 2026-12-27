import { NextResponse, type NextRequest } from 'next/server';
import { createCsp, getCspMode } from './csp';

export function proxy(request: NextRequest) {
  const csp = createCsp(getCspMode(), process.env.NODE_ENV === 'development');
  if (!csp) return NextResponse.next();

  // Next reads the request policy to nonce framework scripts, even in report-only mode.
  const headers = new Headers(request.headers);
  headers.set('x-nonce', csp.nonce);
  headers.set('Content-Security-Policy', csp.policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set(csp.header, csp.policy);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: ['/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|demo/|layout/).*)'],
};
