/**
 * Database Migration Runner
 * 
 * Simple migration tool that reads and executes SQL files from the migrations folder.
 * Tracks applied migrations in the migrations_history table.
 * 
 * Usage:
 *   ts-node database/migrate.ts           # Run all pending migrations
 *   ts-node database/migrate.ts --reset   # Drop all tables and re-run all migrations
 */

import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface Migration {
  filename: string;
  content: string;
}

/**
 * Create database client
 */
function createClient(): Client {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL environment variable is not set');
    console.error('Please create a .env file with DATABASE_URL or set it in your environment');
    process.exit(1);
  }

  return new Client({
    connectionString: databaseUrl,
  });
}

/**
 * Ensure migrations_history table exists
 */
async function ensureMigrationsTable(client: Client): Promise<void> {
  const query = `
    CREATE TABLE IF NOT EXISTS migrations_history (
      id SERIAL PRIMARY KEY,
      migration_name VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  try {
    await client.query(query);
    console.log('✓ Migrations history table ready');
  } catch (error) {
    console.error('Failed to create migrations_history table:', error);
    throw error;
  }
}

/**
 * Get list of already applied migrations
 */
async function getAppliedMigrations(client: Client): Promise<string[]> {
  try {
    const result = await client.query<{ migration_name: string }>(
      'SELECT migration_name FROM migrations_history ORDER BY id ASC'
    );
    return result.rows.map(row => row.migration_name);
  } catch (error) {
    console.error('Failed to fetch applied migrations:', error);
    throw error;
  }
}

/**
 * Read all migration files from the migrations directory
 */
function getMigrationFiles(): Migration[] {
  const migrationsDir = path.join(__dirname, 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error(`Migrations directory not found: ${migrationsDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort(); // Sort to ensure migrations run in order

  return files.map(filename => ({
    filename,
    content: fs.readFileSync(path.join(migrationsDir, filename), 'utf-8'),
  }));
}

/**
 * Apply a single migration
 */
async function applyMigration(
  client: Client,
  migration: Migration
): Promise<void> {
  console.log(`\nApplying migration: ${migration.filename}`);
  
  try {
    // Start transaction
    await client.query('BEGIN');

    // Execute migration SQL
    await client.query(migration.content);

    // Record migration in history
    await client.query(
      'INSERT INTO migrations_history (migration_name) VALUES ($1)',
      [migration.filename]
    );

    // Commit transaction
    await client.query('COMMIT');
    
    console.log(`✓ Successfully applied: ${migration.filename}`);
  } catch (error) {
    // Rollback on error
    await client.query('ROLLBACK');
    console.error(`✗ Failed to apply migration: ${migration.filename}`);
    console.error('Error details:', error);
    throw error;
  }
}

/**
 * Drop all tables (for reset)
 */
async function dropAllTables(client: Client): Promise<void> {
  console.log('\n⚠️  Dropping all tables...');
  
  try {
    await client.query('BEGIN');

    // Drop all tables (cascade to handle foreign keys)
    await client.query(`
      DROP TABLE IF EXISTS transactions CASCADE;
      DROP TABLE IF EXISTS generated_images CASCADE;
      DROP TABLE IF EXISTS sites CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
      DROP TABLE IF EXISTS migrations_history CASCADE;
    `);

    await client.query('COMMIT');
    console.log('✓ All tables dropped');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Failed to drop tables:', error);
    throw error;
  }
}

/**
 * Main migration function
 */
async function runMigrations(reset: boolean = false): Promise<void> {
  const client = createClient();

  try {
    // Connect to database
    await client.connect();
    console.log('✓ Connected to database');

    // Reset if requested
    if (reset) {
      await dropAllTables(client);
    }

    // Ensure migrations table exists
    await ensureMigrationsTable(client);

    // Get applied migrations
    const appliedMigrations = await getAppliedMigrations(client);
    console.log(`\nApplied migrations: ${appliedMigrations.length}`);

    // Get all migration files
    const allMigrations = getMigrationFiles();
    console.log(`Total migration files: ${allMigrations.length}`);

    // Filter pending migrations
    const pendingMigrations = allMigrations.filter(
      migration => !appliedMigrations.includes(migration.filename)
    );

    if (pendingMigrations.length === 0) {
      console.log('\n✓ No pending migrations. Database is up to date!');
      return;
    }

    console.log(`\nPending migrations: ${pendingMigrations.length}`);
    console.log('─'.repeat(50));

    // Apply each pending migration
    for (const migration of pendingMigrations) {
      await applyMigration(client, migration);
    }

    console.log('\n' + '─'.repeat(50));
    console.log('✓ All migrations completed successfully!');
  } catch (error) {
    console.error('\n✗ Migration failed');
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await client.end();
    console.log('\n✓ Database connection closed');
  }
}

/**
 * Parse command line arguments and run migrations
 */
const args = process.argv.slice(2);
const reset = args.includes('--reset');

if (reset) {
  console.log('\n⚠️  RESET MODE: This will drop all tables and re-run all migrations');
  console.log('Press Ctrl+C to cancel, or wait 3 seconds to continue...\n');
  
  setTimeout(() => {
    runMigrations(reset);
  }, 3000);
} else {
  runMigrations(reset);
}