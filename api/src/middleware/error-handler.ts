/**
 * Error Handler Middleware
 * 
 * Global error handling middleware for the Express application.
 * Logs errors with context and returns appropriate HTTP responses.
 */

import { Request, Response, NextFunction } from 'express';
import {
  DatabaseError,
  RecordNotFoundError,
  DuplicateRecordError,
  InsufficientCreditsError,
} from '../types/database';

/**
 * Error response interface
 */
interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: any;
  };
}

/**
 * Global error handler middleware
 * 
 * Handles all errors thrown in the application and converts them
 * to appropriate HTTP responses with proper status codes and messages.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error with context
  console.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString(),
  });

  // Handle specific error types
  if (err instanceof RecordNotFoundError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        message: err.message,
        code: 'RECORD_NOT_FOUND',
      },
    };
    res.status(404).json(response);
    return;
  }

  if (err instanceof DuplicateRecordError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        message: err.message,
        code: 'DUPLICATE_RECORD',
      },
    };
    res.status(409).json(response);
    return;
  }

  if (err instanceof InsufficientCreditsError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        message: err.message,
        code: 'INSUFFICIENT_CREDITS',
      },
    };
    res.status(402).json(response);
    return;
  }

  if (err instanceof DatabaseError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        message: 'Database operation failed',
        code: 'DATABASE_ERROR',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined,
      },
    };
    res.status(500).json(response);
    return;
  }

  // Handle validation errors (from express-validator or similar)
  if (err.name === 'ValidationError') {
    const response: ErrorResponse = {
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: err.message,
      },
    };
    res.status(400).json(response);
    return;
  }

  // Handle generic errors
  const response: ErrorResponse = {
    success: false,
    error: {
      message: 'An unexpected error occurred',
      code: 'INTERNAL_ERROR',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    },
  };
  res.status(500).json(response);
}

/**
 * 404 Not Found handler
 * 
 * Handles requests to non-existent routes.
 */
export function notFoundHandler(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const response: ErrorResponse = {
    success: false,
    error: {
      message: `Route ${req.method} ${req.path} not found`,
      code: 'NOT_FOUND',
    },
  };
  res.status(404).json(response);
}