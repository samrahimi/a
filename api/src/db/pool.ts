/**
 * Database Connection Pool
 * 
 * Manages PostgreSQL connections using the pg library with connection pooling
 * for efficient database access across the application.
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
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection cannot be established
};

/**
 * Create the connection pool
 */
const pool = new Pool(poolConfig);

/**
 * Handle pool errors
 * This catches errors on idle clients (e.g., network interruptions, database restarts)
 */
pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle database client:', {
    message: err.message,
    stack: err.stack,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Handle successful connections (for debugging in development)
 */
pool.on('connect', () => {
  if (process.env.NODE_ENV === 'development') {
    console.log('New database client connected to pool');
  }
});

/**
 * Test database connection on startup
 */
const testConnection = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('Database connection pool initialized successfully');
  } catch (error) {
    console.error('Failed to connect to database:', {
      error: error instanceof Error ? error.message : error,
      timestamp: new Date().toISOString(),
    });
    throw new Error('Database connection failed');
  }
};

// Test connection on module load (optional - can be called explicitly from server startup)
if (process.env.NODE_ENV !== 'test') {
  testConnection().catch((error) => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
}

/**
 * Graceful shutdown handler
 * Closes all database connections when the application shuts down
 */
export const closePool = async (): Promise<void> => {
  try {
    await pool.end();
    console.log('Database pool closed successfully');
  } catch (error) {
    console.error('Error closing database pool:', error);
    throw error;
  }
};

/**
 * Export the pool instance for use throughout the application
 */
export default pool;