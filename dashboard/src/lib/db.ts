/**
 * Database Connection for Dashboard
 * 
 * Shares the database pool from the API package for dashboard queries.
 * Provides wrapper functions for use in Server Actions and API routes.
 */

import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Pool configuration based on environment variables
 */
const poolConfig: PoolConfig = {
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

/**
 * Create the connection pool for dashboard
 */
const pool = new Pool(poolConfig);

/**
 * Handle pool errors
 */
pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle database client:', {
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Export the pool instance
 */
export default pool;

/**
 * Execute a query with parameters
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<{ rows: T[]; rowCount: number | null }> {
  try {
    const result = await pool.query(text, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

/**
 * Get a client from the pool for transactions
 */
export async function getClient() {
  return await pool.connect();
}

/**
 * Graceful shutdown handler
 */
export async function closePool(): Promise<void> {
  try {
    await pool.end();
    console.log('Database pool closed successfully');
  } catch (error) {
    console.error('Error closing database pool:', error);
    throw error;
  }
}