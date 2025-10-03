/**
 * CORS Middleware
 * 
 * Configures Cross-Origin Resource Sharing (CORS) for the API.
 * Handles origin validation and sets appropriate headers for cross-origin requests.
 */

import cors from 'cors';
import { RequestHandler } from 'express';

/**
 * CORS configuration middleware
 * 
 * Features:
 * - Allows credentials (cookies, authorization headers)
 * - Supports origin validation
 * - Proper headers for image requests
 * - Will be enhanced with site-specific checks later
 */
export const corsMiddleware: RequestHandler = cors({
  // Allow requests from any origin for now
  // This will be enhanced with site-specific origin validation
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) {
      return callback(null, true);
    }

    // Allow localhost for development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }

    // For now, allow all origins
    // TODO: Implement site-specific origin validation based on database
    callback(null, true);
  },

  // Allow credentials (cookies, authorization headers, etc.)
  credentials: true,

  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],

  // Allowed headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-API-Key',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],

  // Exposed headers (accessible to the client)
  exposedHeaders: [
    'Content-Length',
    'Content-Type',
    'Cache-Control',
    'ETag',
  ],

  // Cache preflight requests for 24 hours
  maxAge: 86400,
});