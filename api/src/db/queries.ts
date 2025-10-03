/**
 * Database Query Utilities
 * 
 * Parameterized query functions for common database operations.
 * All functions use parameterized queries to prevent SQL injection.
 */

import pool from './pool';
import {
  User,
  Site,
  GeneratedImage,
  Transaction,
  CreateUserInput,
  CreateSiteInput,
  CreateImageInput,
  CreateTransactionInput,
  TransactionStatus,
  DatabaseError,
  RecordNotFoundError,
  DuplicateRecordError,
  InsufficientCreditsError,
} from '../types/database';

// ============================================
// User Queries
// ============================================

/**
 * Get user by email address
 * @param email - User's email address
 * @returns User object or null if not found
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const result = await pool.query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error fetching user by email:', error);
    throw new DatabaseError('Failed to fetch user', error as Error);
  }
}

/**
 * Create a new user
 * @param email - User's email address
 * @param passwordHash - Hashed password
 * @returns Created user object
 */
export async function createUser(
  email: string,
  passwordHash: string
): Promise<User> {
  try {
    const result = await pool.query<User>(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING *`,
      [email, passwordHash]
    );
    return result.rows[0];
  } catch (error: any) {
    console.error('Error creating user:', error);
    if (error.code === '23505') {
      // Unique violation
      throw new DuplicateRecordError('User with this email already exists', error);
    }
    throw new DatabaseError('Failed to create user', error);
  }
}

/**
 * Get user's current credit balance
 * @param userId - User ID
 * @returns Current credit balance
 */
export async function getUserCredits(userId: number): Promise<number> {
  try {
    const result = await pool.query<{ credits_balance: number }>(
      'SELECT credits_balance FROM users WHERE id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      throw new RecordNotFoundError('User not found');
    }
    return result.rows[0].credits_balance;
  } catch (error) {
    if (error instanceof RecordNotFoundError) {
      throw error;
    }
    console.error('Error fetching user credits:', error);
    throw new DatabaseError('Failed to fetch user credits', error as Error);
  }
}

/**
 * Deduct credits from user's balance
 * @param userId - User ID
 * @param amount - Amount of credits to deduct
 * @returns Updated credit balance
 */
export async function deductCredits(
  userId: number,
  amount: number
): Promise<number> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get current balance with row lock
    const balanceResult = await client.query<{ credits_balance: number }>(
      'SELECT credits_balance FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (balanceResult.rows.length === 0) {
      throw new RecordNotFoundError('User not found');
    }

    const currentBalance = balanceResult.rows[0].credits_balance;

    if (currentBalance < amount) {
      throw new InsufficientCreditsError(
        `Insufficient credits. Required: ${amount}, Available: ${currentBalance}`
      );
    }

    // Deduct credits
    const updateResult = await client.query<{ credits_balance: number }>(
      `UPDATE users
       SET credits_balance = credits_balance - $1
       WHERE id = $2
       RETURNING credits_balance`,
      [amount, userId]
    );

    await client.query('COMMIT');
    return updateResult.rows[0].credits_balance;
  } catch (error) {
    await client.query('ROLLBACK');
    if (
      error instanceof RecordNotFoundError ||
      error instanceof InsufficientCreditsError
    ) {
      throw error;
    }
    console.error('Error deducting credits:', error);
    throw new DatabaseError('Failed to deduct credits', error as Error);
  } finally {
    client.release();
  }
}

// ============================================
// Site Queries
// ============================================

/**
 * Get site by site_id
 * @param siteId - Custom site identifier
 * @returns Site object or null if not found
 */
export async function getSiteById(siteId: string): Promise<Site | null> {
  try {
    const result = await pool.query<Site>(
      'SELECT * FROM sites WHERE site_id = $1',
      [siteId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error fetching site by ID:', error);
    throw new DatabaseError('Failed to fetch site', error as Error);
  }
}

/**
 * Create a new site
 * @param userId - Owner user ID
 * @param siteId - Custom site identifier
 * @param originWhitelist - Comma-separated origins or "*"
 * @param stylePrompt - Optional custom style instructions
 * @returns Created site object
 */
export async function createSite(
  userId: number,
  siteId: string,
  originWhitelist?: string | null,
  stylePrompt?: string | null
): Promise<Site> {
  try {
    const result = await pool.query<Site>(
      `INSERT INTO sites (user_id, site_id, origin_whitelist, style_prompt)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, siteId, originWhitelist || null, stylePrompt || null]
    );
    return result.rows[0];
  } catch (error: any) {
    console.error('Error creating site:', error);
    if (error.code === '23505') {
      // Unique violation
      throw new DuplicateRecordError('Site ID already exists', error);
    }
    throw new DatabaseError('Failed to create site', error);
  }
}

/**
 * Update site's origin whitelist
 * @param siteId - Site identifier
 * @param originWhitelist - New origin whitelist
 * @returns Updated site object
 */
export async function updateSiteOrigins(
  siteId: string,
  originWhitelist: string | null
): Promise<Site> {
  try {
    const result = await pool.query<Site>(
      `UPDATE sites
       SET origin_whitelist = $1
       WHERE site_id = $2
       RETURNING *`,
      [originWhitelist, siteId]
    );
    if (result.rows.length === 0) {
      throw new RecordNotFoundError('Site not found');
    }
    return result.rows[0];
  } catch (error) {
    if (error instanceof RecordNotFoundError) {
      throw error;
    }
    console.error('Error updating site origins:', error);
    throw new DatabaseError('Failed to update site origins', error as Error);
  }
}

/**
 * Update site's style prompt
 * @param siteId - Site identifier
 * @param stylePrompt - New style prompt
 * @returns Updated site object
 */
export async function updateSiteStyle(
  siteId: string,
  stylePrompt: string | null
): Promise<Site> {
  try {
    const result = await pool.query<Site>(
      `UPDATE sites
       SET style_prompt = $1
       WHERE site_id = $2
       RETURNING *`,
      [stylePrompt, siteId]
    );
    if (result.rows.length === 0) {
      throw new RecordNotFoundError('Site not found');
    }
    return result.rows[0];
  } catch (error) {
    if (error instanceof RecordNotFoundError) {
      throw error;
    }
    console.error('Error updating site style:', error);
    throw new DatabaseError('Failed to update site style', error as Error);
  }
}

/**
 * Delete a site
 * @param siteId - Site identifier
 * @returns True if deleted, false if not found
 */
export async function deleteSite(siteId: string): Promise<boolean> {
  try {
    const result = await pool.query(
      'DELETE FROM sites WHERE site_id = $1',
      [siteId]
    );
    return result.rowCount !== null && result.rowCount > 0;
  } catch (error) {
    console.error('Error deleting site:', error);
    throw new DatabaseError('Failed to delete site', error as Error);
  }
}

// ============================================
// Generated Image Queries
// ============================================

/**
 * Get image by cache key hash
 * @param cacheKeyHash - Unique cache key hash
 * @returns GeneratedImage object or null if not found
 */
export async function getImageByCacheKey(
  cacheKeyHash: string
): Promise<GeneratedImage | null> {
  try {
    const result = await pool.query<GeneratedImage>(
      'SELECT * FROM generated_images WHERE cache_key_hash = $1',
      [cacheKeyHash]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error fetching image by cache key:', error);
    throw new DatabaseError('Failed to fetch image', error as Error);
  }
}

/**
 * Create a new generated image record
 * @param siteId - Site identifier
 * @param promptText - Image generation prompt
 * @param filename - Image filename (hash.png)
 * @param cacheKeyHash - Unique cache key hash
 * @param width - Optional image width
 * @param height - Optional image height
 * @returns Created GeneratedImage object
 */
export async function createImage(
  siteId: string,
  promptText: string,
  filename: string,
  cacheKeyHash: string,
  width?: number | null,
  height?: number | null
): Promise<GeneratedImage> {
  try {
    const result = await pool.query<GeneratedImage>(
      `INSERT INTO generated_images (site_id, prompt_text, filename, cache_key_hash, width, height)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [siteId, promptText, filename, cacheKeyHash, width || null, height || null]
    );
    return result.rows[0];
  } catch (error: any) {
    console.error('Error creating image:', error);
    if (error.code === '23505') {
      // Unique violation on cache_key_hash
      throw new DuplicateRecordError('Image with this cache key already exists', error);
    }
    throw new DatabaseError('Failed to create image', error);
  }
}

/**
 * Increment image view count
 * @param cacheKeyHash - Cache key hash
 * @returns Updated view count
 */
export async function incrementImageViewCount(
  cacheKeyHash: string
): Promise<number> {
  try {
    const result = await pool.query<{ view_count: number }>(
      `UPDATE generated_images
       SET view_count = view_count + 1
       WHERE cache_key_hash = $1
       RETURNING view_count`,
      [cacheKeyHash]
    );
    if (result.rows.length === 0) {
      throw new RecordNotFoundError('Image not found');
    }
    return result.rows[0].view_count;
  } catch (error) {
    if (error instanceof RecordNotFoundError) {
      throw error;
    }
    console.error('Error incrementing image view count:', error);
    throw new DatabaseError('Failed to increment view count', error as Error);
  }
}

/**
 * Delete an image
 * @param cacheKeyHash - Cache key hash
 * @returns True if deleted, false if not found
 */
export async function deleteImage(cacheKeyHash: string): Promise<boolean> {
  try {
    const result = await pool.query(
      'DELETE FROM generated_images WHERE cache_key_hash = $1',
      [cacheKeyHash]
    );
    return result.rowCount !== null && result.rowCount > 0;
  } catch (error) {
    console.error('Error deleting image:', error);
    throw new DatabaseError('Failed to delete image', error as Error);
  }
}

/**
 * Get images by site ID with pagination
 * @param siteId - Site identifier
 * @param limit - Maximum number of results (default: 50)
 * @param offset - Number of results to skip (default: 0)
 * @returns Array of GeneratedImage objects
 */
export async function getImagesBySiteId(
  siteId: string,
  limit: number = 50,
  offset: number = 0
): Promise<GeneratedImage[]> {
  try {
    const result = await pool.query<GeneratedImage>(
      `SELECT * FROM generated_images
       WHERE site_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [siteId, limit, offset]
    );
    return result.rows;
  } catch (error) {
    console.error('Error fetching images by site ID:', error);
    throw new DatabaseError('Failed to fetch images', error as Error);
  }
}

// ============================================
// Transaction Queries
// ============================================

/**
 * Create a new transaction record
 * @param userId - User ID
 * @param amountUsd - Amount in USD
 * @param creditsAdded - Number of credits added
 * @param stripePaymentId - Optional Stripe payment ID
 * @returns Created Transaction object
 */
export async function createTransaction(
  userId: number,
  amountUsd: number,
  creditsAdded: number,
  stripePaymentId?: string | null
): Promise<Transaction> {
  try {
    const result = await pool.query<Transaction>(
      `INSERT INTO transactions (user_id, amount_usd, credits_added, stripe_payment_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, amountUsd, creditsAdded, stripePaymentId || null]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating transaction:', error);
    throw new DatabaseError('Failed to create transaction', error as Error);
  }
}

/**
 * Update transaction status
 * @param transactionId - Transaction ID
 * @param status - New status (pending, completed, failed)
 * @returns Updated Transaction object
 */
export async function updateTransactionStatus(
  transactionId: number,
  status: TransactionStatus
): Promise<Transaction> {
  try {
    const result = await pool.query<Transaction>(
      `UPDATE transactions
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, transactionId]
    );
    if (result.rows.length === 0) {
      throw new RecordNotFoundError('Transaction not found');
    }
    return result.rows[0];
  } catch (error) {
    if (error instanceof RecordNotFoundError) {
      throw error;
    }
    console.error('Error updating transaction status:', error);
    throw new DatabaseError('Failed to update transaction status', error as Error);
  }
}