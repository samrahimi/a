/**
 * Server Actions for Dashboard
 * 
 * Server-side functions that can be called from client components.
 * Handles authentication, site management, image management, and credit purchases.
 */

'use server';

import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import bcrypt from 'bcryptjs';
import Stripe from 'stripe';
import { authOptions } from './auth';
import { query, getClient } from './db';
import type {
  User,
  Site,
  GeneratedImage,
  Transaction,
  ApiResponse,
  PaginatedResponse,
  CheckoutSessionData,
} from '../types';
import fs from 'fs/promises';
import path from 'path';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

// Load pricing config
const pricingConfigPath = process.env.PRICE_CONFIG_PATH || path.join(process.cwd(), 'config', 'pricing-config.json');
let pricingConfig: any = null;

async function getPricingConfig() {
  if (!pricingConfig) {
    const configContent = await fs.readFile(pricingConfigPath, 'utf-8');
    pricingConfig = JSON.parse(configContent);
  }
  return pricingConfig;
}

// Word lists for generating random site IDs
const adjectives = [
  'happy', 'clever', 'bright', 'swift', 'quiet', 'noble', 'calm', 'brave',
  'wise', 'bold', 'gentle', 'kind', 'loyal', 'proud', 'quick', 'sharp',
  'smooth', 'strong', 'warm', 'cool', 'fresh', 'grand', 'light', 'pure',
  'royal', 'silent', 'solar', 'stellar', 'cosmic', 'mystic', 'magic',
  'azure', 'crimson', 'golden', 'silver', 'crystal', 'diamond', 'emerald',
  'amber', 'jade', 'pearl', 'ruby', 'topaz', 'violet', 'indigo', 'scarlet'
];

const nouns = [
  'falcon', 'eagle', 'tiger', 'lion', 'wolf', 'bear', 'fox', 'hawk',
  'dragon', 'phoenix', 'raven', 'owl', 'lynx', 'panther', 'cobra', 'viper',
  'storm', 'thunder', 'lightning', 'wind', 'wave', 'river', 'ocean', 'mountain',
  'forest', 'valley', 'meadow', 'garden', 'sunset', 'dawn', 'star', 'moon',
  'sun', 'comet', 'nova', 'nebula', 'galaxy', 'planet', 'meteor', 'cosmos',
  'vector', 'matrix', 'cipher', 'prism', 'nexus', 'vertex', 'apex', 'zenith'
];

/**
 * Generate a random two-word site ID
 */
function generateSiteId(): string {
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adjective}-${noun}`;
}

/**
 * Generate a unique site ID that doesn't exist in the database
 */
async function generateUniqueSiteId(): Promise<string> {
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    const siteId = generateSiteId();
    
    // Check if it exists
    const existing = await query<Site>(
      'SELECT id FROM sites WHERE site_id = $1',
      [siteId]
    );
    
    if (existing.rows.length === 0) {
      return siteId;
    }
    
    attempts++;
  }
  
  // Fallback: add a random number
  const siteId = generateSiteId();
  const randomNum = Math.floor(Math.random() * 1000);
  return `${siteId}-${randomNum}`;
}

// ============================================
// Authentication Actions
// ============================================

/**
 * Sign up a new user with email and password
 */
export async function signupUser(
  email: string,
  password: string
): Promise<ApiResponse<User>> {
  try {
    // Validate input
    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }

    if (password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters' };
    }

    // Check if user already exists
    const existingUser = await query<User>(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return { success: false, error: 'User with this email already exists' };
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Get initial credits from config
    const config = await getPricingConfig();

    // Create user
    const result = await query<User>(
      `INSERT INTO users (email, password_hash, credits_balance)
       VALUES ($1, $2, $3)
       RETURNING id, email, credits_balance, created_at`,
      [email, passwordHash, config.initialCredits]
    );

    const user = result.rows[0];

    // Auto-create first site for the user
    try {
      const siteId = await generateUniqueSiteId();
      await query(
        `INSERT INTO sites (user_id, site_id, origin_whitelist)
         VALUES ($1, $2, $3)`,
        [user.id, siteId, '*'] // Allow all origins by default
      );
    } catch (siteError) {
      console.error('Error creating initial site:', siteError);
      // Don't fail signup if site creation fails
    }

    return { success: true, data: user };
  } catch (error) {
    console.error('Signup error:', error);
    return { success: false, error: 'Failed to create account' };
  }
}

// ============================================
// Site Management Actions
// ============================================

/**
 * Get all sites for a user
 */
export async function getUserSites(userId: number): Promise<ApiResponse<Site[]>> {
  try {
    const result = await query<Site>(
      'SELECT * FROM sites WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Get user sites error:', error);
    return { success: false, error: 'Failed to fetch sites' };
  }
}

/**
 * Get a single site by ID (with authorization check)
 */
export async function getSite(siteId: string): Promise<ApiResponse<Site>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    const result = await query<Site>(
      'SELECT * FROM sites WHERE site_id = $1 AND user_id = $2',
      [siteId, session.user.id]
    );

    if (result.rows.length === 0) {
      return { success: false, error: 'Site not found' };
    }

    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Get site error:', error);
    return { success: false, error: 'Failed to fetch site' };
  }
}

/**
 * Create a new site
 */
export async function createSite(
  userId: number,
  siteId: string,
  originWhitelist?: string,
  stylePrompt?: string
): Promise<ApiResponse<Site>> {
  try {
    // Validate site ID
    if (!siteId || siteId.length < 3) {
      return { success: false, error: 'Site ID must be at least 3 characters' };
    }

    // Check if site ID already exists
    const existing = await query<Site>(
      'SELECT id FROM sites WHERE site_id = $1',
      [siteId]
    );

    if (existing.rows.length > 0) {
      return { success: false, error: 'Site ID already exists' };
    }

    // Create site
    const result = await query<Site>(
      `INSERT INTO sites (user_id, site_id, origin_whitelist, style_prompt)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, siteId, originWhitelist || null, stylePrompt || null]
    );

    revalidatePath('/sites');
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Create site error:', error);
    return { success: false, error: 'Failed to create site' };
  }
}

/**
 * Update site's origin whitelist
 */
export async function updateSiteOrigins(
  siteId: string,
  originWhitelist: string
): Promise<ApiResponse<Site>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    const result = await query<Site>(
      `UPDATE sites
       SET origin_whitelist = $1
       WHERE site_id = $2 AND user_id = $3
       RETURNING *`,
      [originWhitelist || null, siteId, session.user.id]
    );

    if (result.rows.length === 0) {
      return { success: false, error: 'Site not found' };
    }

    revalidatePath('/sites');
    revalidatePath(`/sites/${siteId}`);
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Update site origins error:', error);
    return { success: false, error: 'Failed to update origins' };
  }
}

/**
 * Update site's style prompt
 */
export async function updateSiteStyle(
  siteId: string,
  stylePrompt: string
): Promise<ApiResponse<Site>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    const result = await query<Site>(
      `UPDATE sites
       SET style_prompt = $1
       WHERE site_id = $2 AND user_id = $3
       RETURNING *`,
      [stylePrompt || null, siteId, session.user.id]
    );

    if (result.rows.length === 0) {
      return { success: false, error: 'Site not found' };
    }

    revalidatePath('/sites');
    revalidatePath(`/sites/${siteId}`);
    return { success: true, data: result.rows[0] };
  } catch (error) {
    console.error('Update site style error:', error);
    return { success: false, error: 'Failed to update style' };
  }
}

/**
 * Delete a site
 */
export async function deleteSite(siteId: string): Promise<ApiResponse<boolean>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    const result = await query(
      'DELETE FROM sites WHERE site_id = $1 AND user_id = $2',
      [siteId, session.user.id]
    );

    if (result.rowCount === 0) {
      return { success: false, error: 'Site not found' };
    }

    revalidatePath('/sites');
    return { success: true, data: true };
  } catch (error) {
    console.error('Delete site error:', error);
    return { success: false, error: 'Failed to delete site' };
  }
}

// ============================================
// Image Management Actions
// ============================================

/**
 * Get images for a site with pagination
 */
export async function getSiteImages(
  siteId: string,
  page: number = 1
): Promise<ApiResponse<PaginatedResponse<GeneratedImage>>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Verify user owns this site
    const siteCheck = await query<Site>(
      'SELECT id FROM sites WHERE site_id = $1 AND user_id = $2',
      [siteId, session.user.id]
    );

    if (siteCheck.rows.length === 0) {
      return { success: false, error: 'Site not found' };
    }

    const limit = 20;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query<{ count: string }>(
      'SELECT COUNT(*) FROM generated_images WHERE site_id = $1',
      [siteId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get images
    const result = await query<GeneratedImage>(
      `SELECT * FROM generated_images
       WHERE site_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [siteId, limit, offset]
    );

    return {
      success: true,
      data: {
        data: result.rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Get site images error:', error);
    return { success: false, error: 'Failed to fetch images' };
  }
}

/**
 * Delete an image
 */
export async function deleteImage(
  cacheKeyHash: string
): Promise<ApiResponse<boolean>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Get image and verify ownership through site
    const imageResult = await query<GeneratedImage & { user_id: number }>(
      `SELECT gi.*, s.user_id
       FROM generated_images gi
       JOIN sites s ON gi.site_id = s.site_id
       WHERE gi.cache_key_hash = $1`,
      [cacheKeyHash]
    );

    if (imageResult.rows.length === 0) {
      return { success: false, error: 'Image not found' };
    }

    const image = imageResult.rows[0];

    if (image.user_id !== session.user.id) {
      return { success: false, error: 'Not authorized' };
    }

    // Delete from database
    await query('DELETE FROM generated_images WHERE cache_key_hash = $1', [
      cacheKeyHash,
    ]);

    // Delete file from filesystem
    try {
      const imagePath = path.join(
        process.cwd(),
        '../../api/public',
        image.filename
      );
      await fs.unlink(imagePath);
    } catch (fileError) {
      console.error('Error deleting image file:', fileError);
      // Continue even if file deletion fails
    }

    revalidatePath(`/sites/${image.site_id}/images`);
    return { success: true, data: true };
  } catch (error) {
    console.error('Delete image error:', error);
    return { success: false, error: 'Failed to delete image' };
  }
}

// ============================================
// Credit Management Actions
// ============================================

/**
 * Get user's current credit balance
 */
export async function getUserCredits(userId: number): Promise<ApiResponse<number>> {
  try {
    const result = await query<{ credits_balance: number }>(
      'SELECT credits_balance FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return { success: false, error: 'User not found' };
    }

    return { success: true, data: result.rows[0].credits_balance };
  } catch (error) {
    console.error('Get user credits error:', error);
    return { success: false, error: 'Failed to fetch credits' };
  }
}

/**
 * Get user's transaction history
 */
export async function getUserTransactions(
  userId: number,
  limit: number = 10
): Promise<ApiResponse<Transaction[]>> {
  try {
    const result = await query<Transaction>(
      `SELECT * FROM transactions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );

    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Get transactions error:', error);
    return { success: false, error: 'Failed to fetch transactions' };
  }
}

/**
 * Create a Stripe checkout session for purchasing credits
 */
export async function createCheckoutSession(
  userId: number,
  amountUsd: number
): Promise<ApiResponse<CheckoutSessionData>> {
  try {
    const config = await getPricingConfig();

    // Validate amount
    if (amountUsd < config.minimumPurchase) {
      return {
        success: false,
        error: `Minimum purchase amount is $${config.minimumPurchase}`,
      };
    }

    if (amountUsd > config.maximumPurchase) {
      return {
        success: false,
        error: `Maximum purchase amount is $${config.maximumPurchase}`,
      };
    }

    const creditsToAdd = Math.floor(amountUsd * config.creditsPerDollar);

    // Create pending transaction
    const transactionResult = await query<Transaction>(
      `INSERT INTO transactions (user_id, amount_usd, credits_added, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id`,
      [userId, amountUsd, creditsToAdd]
    );

    const transactionId = transactionResult.rows[0].id;

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Nanify Credits',
              description: `${creditsToAdd} credits`,
            },
            unit_amount: Math.round(amountUsd * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/credits?success=true`,
      cancel_url: `${process.env.NEXTAUTH_URL}/credits?canceled=true`,
      metadata: {
        userId: userId.toString(),
        transactionId: transactionId.toString(),
        creditsToAdd: creditsToAdd.toString(),
      },
    });

    // Update transaction with Stripe payment ID
    await query(
      'UPDATE transactions SET stripe_payment_id = $1 WHERE id = $2',
      [session.id, transactionId]
    );

    return {
      success: true,
      data: {
        sessionId: session.id,
        url: session.url!,
      },
    };
  } catch (error) {
    console.error('Create checkout session error:', error);
    return { success: false, error: 'Failed to create checkout session' };
  }
}

/**
 * Handle Stripe webhook for payment confirmation
 */
export async function handleStripeWebhook(
  payload: string,
  signature: string
): Promise<ApiResponse<boolean>> {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

    // Verify webhook signature
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    // Handle the event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      const userId = parseInt(session.metadata!.userId);
      const transactionId = parseInt(session.metadata!.transactionId);
      const creditsToAdd = parseInt(session.metadata!.creditsToAdd);

      // Use a transaction to update both tables
      const client = await getClient();

      try {
        await client.query('BEGIN');

        // Update transaction status
        await client.query(
          `UPDATE transactions
           SET status = 'completed'
           WHERE id = $1`,
          [transactionId]
        );

        // Add credits to user account
        await client.query(
          `UPDATE users
           SET credits_balance = credits_balance + $1
           WHERE id = $2`,
          [creditsToAdd, userId]
        );

        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }

      revalidatePath('/credits');
      revalidatePath('/dashboard');
    }

    return { success: true, data: true };
  } catch (error) {
    console.error('Webhook error:', error);
    return { success: false, error: 'Webhook processing failed' };
  }
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats(userId: number): Promise<
  ApiResponse<{
    totalSites: number;
    totalImages: number;
    creditsBalance: number;
    recentTransactions: Transaction[];
  }>
> {
  try {
    // Get total sites
    const sitesResult = await query<{ count: string }>(
      'SELECT COUNT(*) FROM sites WHERE user_id = $1',
      [userId]
    );
    const totalSites = parseInt(sitesResult.rows[0].count);

    // Get total images across all user sites
    const imagesResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM generated_images gi
       JOIN sites s ON gi.site_id = s.site_id
       WHERE s.user_id = $1`,
      [userId]
    );
    const totalImages = parseInt(imagesResult.rows[0].count);

    // Get credit balance
    const creditsResult = await query<{ credits_balance: number }>(
      'SELECT credits_balance FROM users WHERE id = $1',
      [userId]
    );
    const creditsBalance = creditsResult.rows[0].credits_balance;

    // Get recent transactions
    const transactionsResult = await query<Transaction>(
      `SELECT * FROM transactions
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 5`,
      [userId]
    );

    return {
      success: true,
      data: {
        totalSites,
        totalImages,
        creditsBalance,
        recentTransactions: transactionsResult.rows,
      },
    };
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return { success: false, error: 'Failed to fetch dashboard stats' };
  }
}