/**
 * Configuration Module
 * 
 * Loads and validates environment variables and configuration files.
 * Provides a typed configuration object for the application.
 */

import { config as loadEnv } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables from .env file
loadEnv();

/**
 * Pricing configuration interface
 */
interface PricingConfig {
  creditsPerDollar: number;
  minimumPurchase: number;
  maximumPurchase: number;
  initialCredits: number;
}

/**
 * Application configuration interface
 */
interface Config {
  // Server configuration
  port: number;
  nodeEnv: string;
  
  // Database configuration
  databaseUrl: string;
  
  // Gemini API configuration
  geminiApiKey: string;
  
  // Pricing configuration
  pricing: PricingConfig;
}

/**
 * Load pricing configuration from JSON file
 */
function loadPricingConfig(): PricingConfig {
  try {
    const configPath = process.env.PRICE_CONFIG_PATH || join(__dirname, '..', 'config', 'pricing-config.json');
    let configData: string | null = null;
    configData = readFileSync(configPath, 'utf-8');
    if (!configData) {
      throw new Error('pricing-config.json not found in any expected location');
    }
    
    return JSON.parse(configData) as PricingConfig;
  } catch (error) {
    console.error('Failed to load pricing configuration:', error);
    throw new Error('Could not load pricing-config.json');
  }
}

/**
 * Validate required environment variables
 */
function validateConfig(): void {
  const required = [
    'DATABASE_URL',
    'GEMINI_API_KEY',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }
}

/**
 * Create and export the configuration object
 */
function createConfig(): Config {
  // Validate required variables
  validateConfig();

  // Load pricing configuration
  const pricing = loadPricingConfig();

  return {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    databaseUrl: process.env.DATABASE_URL!,
    geminiApiKey: process.env.GEMINI_API_KEY!,
    pricing,
  };
}

// Export the configuration object
export const config = createConfig();

// Export the type for use in other modules
export type { Config, PricingConfig };