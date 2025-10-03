/**
 * Database Type Definitions
 * 
 * TypeScript interfaces for all database tables and related types.
 * These types ensure type safety when working with database queries and results.
 */

/**
 * User account with email authentication and credit balance
 */
export interface User {
  id: number;
  email: string;
  password_hash: string;
  credits_balance: number;
  created_at: Date;
}

/**
 * Site registered by a user with custom identifier and styling
 */
export interface Site {
  id: number;
  user_id: number;
  site_id: string;
  origin_whitelist: string | null;
  style_prompt: string | null;
  created_at: Date;
}

/**
 * Generated image with metadata and cache information
 */
export interface GeneratedImage {
  id: number;
  site_id: string;
  prompt_text: string;
  filename: string;
  cache_key_hash: string;
  width: number | null;
  height: number | null;
  view_count: number;
  created_at: Date;
}

/**
 * Payment transaction for credit purchases
 */
export interface Transaction {
  id: number;
  user_id: number;
  amount_usd: number;
  credits_added: number;
  stripe_payment_id: string | null;
  status: TransactionStatus;
  created_at: Date;
}

/**
 * Transaction status enum
 */
export type TransactionStatus = 'pending' | 'completed' | 'failed';

/**
 * Migration history tracking
 */
export interface MigrationHistory {
  id: number;
  migration_name: string;
  applied_at: Date;
}

/**
 * Input types for creating new records (without auto-generated fields)
 */

export interface CreateUserInput {
  email: string;
  password_hash: string;
  credits_balance?: number;
}

export interface CreateSiteInput {
  user_id: number;
  site_id: string;
  origin_whitelist?: string | null;
  style_prompt?: string | null;
}

export interface CreateImageInput {
  site_id: string;
  prompt_text: string;
  filename: string;
  cache_key_hash: string;
  width?: number | null;
  height?: number | null;
}

export interface CreateTransactionInput {
  user_id: number;
  amount_usd: number;
  credits_added: number;
  stripe_payment_id?: string | null;
  status?: TransactionStatus;
}

/**
 * Update types for modifying existing records
 */

export interface UpdateSiteOriginsInput {
  origin_whitelist: string | null;
}

export interface UpdateSiteStyleInput {
  style_prompt: string | null;
}

export interface UpdateTransactionStatusInput {
  status: TransactionStatus;
}

/**
 * Query result types
 */

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Database error types
 */

export class DatabaseError extends Error {
  constructor(message: string, public originalError?: Error) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export class RecordNotFoundError extends DatabaseError {
  constructor(message: string) {
    super(message);
    this.name = 'RecordNotFoundError';
  }
}

export class DuplicateRecordError extends DatabaseError {
  constructor(message: string, originalError?: Error) {
    super(message, originalError);
    this.name = 'DuplicateRecordError';
  }
}

export class InsufficientCreditsError extends DatabaseError {
  constructor(message: string) {
    super(message);
    this.name = 'InsufficientCreditsError';
  }
}