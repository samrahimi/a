/**
 * Type Definitions for Dashboard
 * 
 * Imports database types from API and adds additional types for forms, UI state, and sessions
 */

// Import database types directly
import type {
  User as DbUser,
  Site as DbSite,
  GeneratedImage as DbGeneratedImage,
  Transaction as DbTransaction,
  TransactionStatus as DbTransactionStatus,
  CreateUserInput as DbCreateUserInput,
  CreateSiteInput as DbCreateSiteInput,
  CreateImageInput as DbCreateImageInput,
  CreateTransactionInput as DbCreateTransactionInput,
  DatabaseError as DbDatabaseError,
  RecordNotFoundError as DbRecordNotFoundError,
  DuplicateRecordError as DbDuplicateRecordError,
  InsufficientCreditsError as DbInsufficientCreditsError,
} from '../../../api/src/types/database';

// Re-export with cleaner names
export type User = DbUser;
export type Site = DbSite;
export type GeneratedImage = DbGeneratedImage;
export type Transaction = DbTransaction;
export type TransactionStatus = DbTransactionStatus;
export type CreateUserInput = DbCreateUserInput;
export type CreateSiteInput = DbCreateSiteInput;
export type CreateImageInput = DbCreateImageInput;
export type CreateTransactionInput = DbCreateTransactionInput;
export type DatabaseError = DbDatabaseError;
export type RecordNotFoundError = DbRecordNotFoundError;
export type DuplicateRecordError = DbDuplicateRecordError;
export type InsufficientCreditsError = DbInsufficientCreditsError;

/**
 * NextAuth Session Types
 * Extend NextAuth types to include custom user properties
 */
import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: number;
      email: string;
      credits_balance: number;
    };
  }

  interface User {
    id: string;
    email: string;
    credits_balance: number;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email: string;
    credits_balance: number;
  }
}

export interface SessionUser {
  id: number;
  email: string;
  credits_balance: number;
}

/**
 * Form Input Types
 */
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface CreateSiteFormData {
  siteId: string;
  originWhitelist: string;
  allowAll: boolean;
  stylePrompt: string;
}

export interface UpdateSiteFormData {
  originWhitelist: string;
  allowAll: boolean;
  stylePrompt: string;
}

export interface PurchaseCreditsFormData {
  amountUsd: number;
}

/**
 * API Response Types
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Dashboard Stats
 */
export interface DashboardStats {
  totalSites: number;
  totalImages: number;
  creditsBalance: number;
  recentTransactions: Transaction[];
}

/**
 * Site with Image Count
 */
export interface SiteWithStats {
  id: number;
  user_id: number;
  site_id: string;
  origin_whitelist: string | null;
  style_prompt: string | null;
  created_at: Date;
  imageCount: number;
}

/**
 * Stripe Checkout Session Data
 */
export interface CheckoutSessionData {
  sessionId: string;
  url: string;
}

/**
 * Pricing Configuration
 */
export interface PricingConfig {
  creditsPerDollar: number;
  minimumPurchase: number;
  maximumPurchase: number;
  initialCredits: number;
}