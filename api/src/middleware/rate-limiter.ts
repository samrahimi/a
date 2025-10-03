/**
 * Rate Limiter Middleware
 * 
 * Implements rate limiting to prevent abuse and ensure fair usage.
 * Uses rate-limiter-flexible for memory-based rate limiting.
 */

import { RateLimiterMemory } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';

/**
 * Rate limiter configuration
 * - 100 requests per minute per IP address
 * - Blocks further requests when limit is exceeded
 */
const rateLimiter = new RateLimiterMemory({
  points: 100, // Number of requests
  duration: 60, // Per 60 seconds (1 minute)
});

/**
 * Rate limiter middleware
 * 
 * Tracks requests by IP address and blocks when limit is exceeded.
 * Returns 429 status code with retry information when rate limit is hit.
 */
export async function rateLimiterMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Get client IP address
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    // Consume 1 point for this request
    await rateLimiter.consume(clientIp);

    // Request is allowed, proceed
    next();
  } catch (rateLimiterRes: any) {
    // Rate limit exceeded
    console.warn('Rate limit exceeded', {
      ip: req.ip || req.socket.remoteAddress,
      path: req.path,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    // Calculate retry time
    const retryAfter = Math.ceil(rateLimiterRes.msBeforeNext / 1000);

    // Set rate limit headers
    res.set({
      'Retry-After': retryAfter.toString(),
      'X-RateLimit-Limit': '100',
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': new Date(Date.now() + rateLimiterRes.msBeforeNext).toISOString(),
    });

    // Return 429 Too Many Requests
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many requests, please try again later',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter,
      },
    });
  }
}