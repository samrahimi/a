-- Initial Database Schema for Imaging Service
-- 
-- To run this migration:
-- 1. Ensure you have PostgreSQL installed and running
-- 2. Create the database: createdb nanify_db
-- 3. Run this migration: psql -d nanify_db -f database/migrations/001_initial_schema.sql
-- 
-- Or use the migration runner: node database/migrate.ts

-- Create migrations_history table to track applied migrations
CREATE TABLE IF NOT EXISTS migrations_history (
  id SERIAL PRIMARY KEY,
  migration_name VARCHAR(255) UNIQUE NOT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Users Table
-- ============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  credits_balance INTEGER DEFAULT 100 NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Sites Table
-- ============================================
CREATE TABLE sites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  site_id VARCHAR(100) UNIQUE NOT NULL,
  origin_whitelist TEXT,
  style_prompt TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Generated Images Table
-- ============================================
CREATE TABLE generated_images (
  id SERIAL PRIMARY KEY,
  site_id VARCHAR(100) NOT NULL REFERENCES sites(site_id) ON DELETE CASCADE,
  prompt_text TEXT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  cache_key_hash VARCHAR(64) UNIQUE NOT NULL,
  width INTEGER,
  height INTEGER,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Transactions Table
-- ============================================
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_usd DECIMAL(10,2) NOT NULL,
  credits_added INTEGER NOT NULL,
  stripe_payment_id VARCHAR(255) UNIQUE,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Indexes for Performance
-- ============================================

-- Index on users.email for login lookups
CREATE INDEX idx_users_email ON users(email);

-- Index on sites.site_id for authentication lookups
CREATE INDEX idx_sites_site_id ON sites(site_id);

-- Index on generated_images.cache_key_hash for fast cache lookups
CREATE INDEX idx_generated_images_cache_key_hash ON generated_images(cache_key_hash);

-- Index on generated_images.site_id for browsing images by site
CREATE INDEX idx_generated_images_site_id ON generated_images(site_id);

-- Additional helpful indexes
CREATE INDEX idx_sites_user_id ON sites(user_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_generated_images_created_at ON generated_images(created_at DESC);

-- ============================================
-- Comments for Documentation
-- ============================================

COMMENT ON TABLE users IS 'User accounts with email authentication and credit balance';
COMMENT ON TABLE sites IS 'Sites registered by users with custom identifiers and styling';
COMMENT ON TABLE generated_images IS 'Cache of all generated images with metadata';
COMMENT ON TABLE transactions IS 'Payment transactions for credit purchases';

COMMENT ON COLUMN sites.site_id IS 'Custom site identifier (e.g., "torontohamsters123")';
COMMENT ON COLUMN sites.origin_whitelist IS 'Comma-separated origins or "*" for allow all';
COMMENT ON COLUMN generated_images.cache_key_hash IS 'Unique hash for caching and deduplication';
COMMENT ON COLUMN transactions.status IS 'Transaction status: pending, completed, or failed';