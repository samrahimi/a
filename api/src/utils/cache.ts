/**
 * Cache Utilities
 * 
 * Helper functions for managing cached images in the file system.
 * Handles cache key generation, hashing, and file operations.
 */

import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import { join } from 'path';

/**
 * Public directory path for cached images
 */
const PUBLIC_DIR = join(__dirname, '..', '..', 'public');

/**
 * Generate cache key from prompt, site ID, and optional namespace
 * 
 * Format: lowercase(prompt)|siteId|namespace
 * 
 * @param prompt - The image generation prompt
 * @param siteId - The site identifier
 * @param namespace - Optional namespace for categorization
 * @returns Cache key string
 */
export function generateCacheKey(
  prompt: string,
  siteId: string,
  namespace?: string
): string {
  const normalizedPrompt = prompt.toLowerCase().trim();
  const parts = [normalizedPrompt, siteId];
  
  if (namespace) {
    parts.push(namespace);
  }
  
  return parts.join('|');
}

/**
 * Hash cache key to create a unique filename
 * 
 * Uses SHA-256 to create a consistent hex hash from the cache key.
 * 
 * @param cacheKey - The cache key to hash
 * @returns Hex hash string
 */
export function hashCacheKey(cacheKey: string): string {
  return createHash('sha256').update(cacheKey).digest('hex');
}

/**
 * Get the file path for a cached image
 * 
 * @param cacheKeyHash - The hashed cache key
 * @returns Full file path to the cached image
 */
export function getCachedImagePath(cacheKeyHash: string): string {
  return join(PUBLIC_DIR, `${cacheKeyHash}.png`);
}

/**
 * Check if an image is cached in the file system
 * 
 * @param cacheKeyHash - The hashed cache key
 * @returns Promise resolving to true if cached, false otherwise
 */
export async function isCached(cacheKeyHash: string): Promise<boolean> {
  try {
    const filePath = getCachedImagePath(cacheKeyHash);
    await fs.access(filePath);
    return true;
  } catch (error) {
    // File doesn't exist or is not accessible
    return false;
  }
}

/**
 * Save image buffer to cache
 * 
 * Creates the public directory if it doesn't exist and saves
 * the image buffer to a PNG file.
 * 
 * @param cacheKeyHash - The hashed cache key
 * @param imageBuffer - The image data as a buffer
 */
export async function saveCachedImage(
  cacheKeyHash: string,
  imageBuffer: Buffer
): Promise<void> {
  try {
    // Ensure public directory exists
    await fs.mkdir(PUBLIC_DIR, { recursive: true });
    
    // Save image to file
    const filePath = getCachedImagePath(cacheKeyHash);
    await fs.writeFile(filePath, imageBuffer);
    
    console.log('Image cached successfully', {
      hash: cacheKeyHash,
      path: filePath,
      size: imageBuffer.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Failed to cache image:', {
      error: error instanceof Error ? error.message : error,
      hash: cacheKeyHash,
      timestamp: new Date().toISOString(),
    });
    throw new Error('Failed to save cached image');
  }
}

/**
 * Delete cached image from file system
 * 
 * @param cacheKeyHash - The hashed cache key
 */
export async function deleteCachedImage(cacheKeyHash: string): Promise<void> {
  try {
    const filePath = getCachedImagePath(cacheKeyHash);
    await fs.unlink(filePath);
    
    console.log('Cached image deleted', {
      hash: cacheKeyHash,
      path: filePath,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // If file doesn't exist, treat as success
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.log('Cached image already deleted or never existed', {
        hash: cacheKeyHash,
      });
      return;
    }
    
    console.error('Failed to delete cached image:', {
      error: error instanceof Error ? error.message : error,
      hash: cacheKeyHash,
      timestamp: new Date().toISOString(),
    });
    throw new Error('Failed to delete cached image');
  }
}