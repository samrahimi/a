/**
 * NextAuth Middleware
 * 
 * Protects all routes except login, signup, and API auth routes
 * Redirects unauthenticated users to login page
 */

export { default } from 'next-auth/middleware';

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - /login (login page)
     * - /signup (signup page)
     * - /api/auth/* (NextAuth API routes)
     * - /api/stripe/webhook (Stripe webhook - no auth required)
     * - /_next/static (static files)
     * - /_next/image (image optimization)
     * - /favicon.ico (favicon)
     */
    '/((?!login|signup|api/auth|api/stripe/webhook|_next/static|_next/image|favicon.ico).*)',
  ],
};