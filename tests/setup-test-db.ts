/**
 * Test Database Setup Script
 * 
 * This script sets up the test database with:
 * - A test user account
 * - Test sites
 * - Initial credits
 * 
 * Run: ts-node tests/setup-test-db.ts
 */

import { config as loadEnv } from 'dotenv';
import { join } from 'path';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import { readFileSync } from 'fs';

// Load environment variables from tests/.env if it exists
loadEnv({ path: join(__dirname, '.env') });

// Load test fixtures
const testSites = JSON.parse(
  readFileSync(join(__dirname, 'fixtures', 'test-sites.json'), 'utf-8')
);

interface TestSite {
  site_id: string;
  origin_whitelist: string | null;
  style_prompt: string | null;
}

interface SetupResult {
  user: {
    id: number;
    email: string;
    credits_balance: number;
  };
  sites: Array<{
    site_id: string;
    origin_whitelist: string | null;
    style_prompt: string | null;
  }>;
}

/**
 * Main setup function
 */
async function setupTestDatabase(): Promise<SetupResult> {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('=================================');
    console.log('Test Database Setup');
    console.log('=================================');
    console.log('Database:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'));
    console.log('');

    // Get configuration from environment or use defaults
    const testEmail = process.env.TEST_USER_EMAIL || 'test@example.com';
    const testPassword = process.env.TEST_USER_PASSWORD || 'testpassword123';
    const initialCredits = parseInt(process.env.TEST_INITIAL_CREDITS || '100', 10);

    // Step 1: Check if user already exists
    console.log('Step 1: Checking for existing test user...');
    const existingUserResult = await pool.query(
      'SELECT id, email, credits_balance FROM users WHERE email = $1',
      [testEmail]
    );

    let userId: number;
    let userCredits: number;

    if (existingUserResult.rows.length > 0) {
      console.log('✓ Test user already exists');
      userId = existingUserResult.rows[0].id;
      userCredits = existingUserResult.rows[0].credits_balance;
      console.log(`  User ID: ${userId}`);
      console.log(`  Current Credits: ${userCredits}`);
      
      // Update credits to initial amount
      if (userCredits !== initialCredits) {
        console.log(`  Updating credits to ${initialCredits}...`);
        await pool.query(
          'UPDATE users SET credits_balance = $1 WHERE id = $2',
          [initialCredits, userId]
        );
        userCredits = initialCredits;
        console.log('✓ Credits updated');
      }
    } else {
      // Create new user
      console.log('Creating new test user...');
      const passwordHash = await bcrypt.hash(testPassword, 10);
      
      const userResult = await pool.query(
        `INSERT INTO users (email, password_hash, credits_balance)
         VALUES ($1, $2, $3)
         RETURNING id, email, credits_balance`,
        [testEmail, passwordHash, initialCredits]
      );

      userId = userResult.rows[0].id;
      userCredits = userResult.rows[0].credits_balance;
      console.log('✓ Test user created');
      console.log(`  User ID: ${userId}`);
      console.log(`  Email: ${testEmail}`);
      console.log(`  Credits: ${userCredits}`);
    }

    console.log('');

    // Step 2: Create test sites
    console.log('Step 2: Setting up test sites...');
    const createdSites: Array<{ site_id: string; origin_whitelist: string | null; style_prompt: string | null }> = [];

    for (const siteConfig of testSites as TestSite[]) {
      // Check if site already exists
      const existingSiteResult = await pool.query(
        'SELECT site_id, origin_whitelist, style_prompt FROM sites WHERE site_id = $1',
        [siteConfig.site_id]
      );

      if (existingSiteResult.rows.length > 0) {
        console.log(`✓ Site "${siteConfig.site_id}" already exists`);
        
        // Update the site configuration
        await pool.query(
          `UPDATE sites 
           SET origin_whitelist = $1, style_prompt = $2
           WHERE site_id = $3`,
          [siteConfig.origin_whitelist, siteConfig.style_prompt, siteConfig.site_id]
        );
        console.log(`  Updated configuration`);
      } else {
        // Create new site
        await pool.query(
          `INSERT INTO sites (user_id, site_id, origin_whitelist, style_prompt)
           VALUES ($1, $2, $3, $4)`,
          [userId, siteConfig.site_id, siteConfig.origin_whitelist, siteConfig.style_prompt]
        );
        console.log(`✓ Created site "${siteConfig.site_id}"`);
      }

      console.log(`  Origin Whitelist: ${siteConfig.origin_whitelist || 'none'}`);
      console.log(`  Style Prompt: ${siteConfig.style_prompt || 'none'}`);
      
      createdSites.push({
        site_id: siteConfig.site_id,
        origin_whitelist: siteConfig.origin_whitelist,
        style_prompt: siteConfig.style_prompt,
      });
    }

    console.log('');
    console.log('=================================');
    console.log('Setup Complete!');
    console.log('=================================');
    console.log('Test Credentials:');
    console.log(`  Email: ${testEmail}`);
    console.log(`  Password: ${testPassword}`);
    console.log(`  User ID: ${userId}`);
    console.log(`  Credits: ${userCredits}`);
    console.log('');
    console.log('Test Sites:');
    createdSites.forEach(site => {
      console.log(`  - ${site.site_id}`);
    });
    console.log('=================================');
    console.log('');

    return {
      user: {
        id: userId,
        email: testEmail,
        credits_balance: userCredits,
      },
      sites: createdSites,
    };
  } catch (error) {
    console.error('Setup failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run setup if executed directly
if (require.main === module) {
  setupTestDatabase()
    .then(() => {
      console.log('Test database setup completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test database setup failed:', error);
      process.exit(1);
    });
}

export { setupTestDatabase, SetupResult };