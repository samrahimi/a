/**
 * Image Generation Route
 * 
 * Main API endpoint for generating and serving images.
 * Implements caching, origin validation, and credit management.
 */

import { Router, Request, Response } from 'express';
import { getSiteById } from '../db/queries';
import { getUserCredits, deductCredits } from '../db/queries';
import { getImageByCacheKey, createImage, incrementImageViewCount } from '../db/queries';
import { generateImage } from '../services/image-generator';
import {
  generateCacheKey,
  hashCacheKey,
  getCachedImagePath,
  isCached,
  saveCachedImage,
} from '../utils/cache';
import { isOriginAllowed, getRequestOrigin } from '../utils/origin-validator';

const router = Router();

/**
 * Grey placeholder SVG for error cases
 */
const PLACEHOLDER_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="#cccccc"/>
  <text x="50%" y="50%" text-anchor="middle" fill="#666666" font-family="Arial" font-size="16">
    Image generation failed
  </text>
</svg>
`)}`;

/**
 * GET /image - Generate or serve cached image
 * 
 * Query parameters:
 * - prompt: Image description (required)
 * - site_id: Site identifier (required)
 * - namespace: Optional namespace for categorization
 * - width: Optional width (stored but not used for generation yet)
 * - height: Optional height (stored but not used for generation yet)
 * - caching: Enable/disable caching (default: true)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    // Extract query parameters
    const {
      prompt: rawPrompt,
      site_id: siteId,
      namespace,
      width,
      height,
      caching = 'true',
    } = req.query;

    // Validate required parameters
    if (!siteId || typeof siteId !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Missing required parameter: site_id',
          code: 'MISSING_SITE_ID',
        },
      });
    }

    if (!rawPrompt || typeof rawPrompt !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Missing required parameter: prompt',
          code: 'MISSING_PROMPT',
        },
      });
    }

    // Get site configuration
    const site = await getSiteById(siteId);
    if (!site) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid site_id',
          code: 'INVALID_SITE_ID',
        },
      });
    }

    // Validate origin (skip for localhost)
    const requestOrigin = getRequestOrigin(req);
    if (requestOrigin && !requestOrigin.includes('localhost') && !requestOrigin.includes('127.0.0.1')) {
      if (site.origin_whitelist && !isOriginAllowed(requestOrigin, site.origin_whitelist)) {
        console.warn('Origin not allowed', {
          origin: requestOrigin,
          siteId,
          whitelist: site.origin_whitelist,
        });
        return res.status(403).json({
          success: false,
          error: {
            message: 'Origin not allowed',
            code: 'ORIGIN_NOT_ALLOWED',
          },
        });
      }
    }

    // Reconstruct prompt (replace underscores with spaces)
    const prompt = rawPrompt.replace(/_/g, ' ');

    // Parse optional dimensions
    const widthNum = width ? parseInt(width as string, 10) : null;
    const heightNum = height ? parseInt(height as string, 10) : null;

    // Check if caching is enabled
    const cachingEnabled = caching === 'true' || caching === '1';

    // Generate cache key
    const cacheKey = generateCacheKey(
      prompt,
      siteId,
      namespace as string | undefined
    );
    const cacheKeyHash = hashCacheKey(cacheKey);

    // Check if image is cached (if caching enabled)
    if (cachingEnabled) {
      const fileExists = await isCached(cacheKeyHash);
      const dbRecord = await getImageByCacheKey(cacheKeyHash);

      if (fileExists && dbRecord) {
        // Image is cached, increment view count asynchronously
        incrementImageViewCount(cacheKeyHash).catch(error => {
          console.error('Failed to increment view count:', error);
        });

        // Serve cached image
        const imagePath = getCachedImagePath(cacheKeyHash);
        return res.sendFile(imagePath, {
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
          },
        });
      }
    }

    // Image not cached or caching disabled - generate new image
    
    // Check user has credits
    const userCredits = await getUserCredits(site.user_id);
    if (userCredits < 1) {
      return res.status(402).json({
        success: false,
        error: {
          message: 'Insufficient credits',
          code: 'INSUFFICIENT_CREDITS',
        },
      });
    }

    // Generate image with optional style instructions
    console.log('Generating new image', {
      prompt,
      siteId,
      namespace,
      hasStylePrompt: !!site.style_prompt,
    });

    const imageBuffer = await generateImage(
      prompt,
      site.style_prompt || undefined
    );

    // Save to cache
    await saveCachedImage(cacheKeyHash, imageBuffer);

    // Deduct 1 credit from user
    await deductCredits(site.user_id, 1);

    // Save metadata to database (async, don't block response)
    const filename = `${cacheKeyHash}.png`;
    createImage(
      siteId,
      prompt,
      filename,
      cacheKeyHash,
      widthNum,
      heightNum
    ).catch(error => {
      console.error('Failed to save image metadata:', error);
    });

    // Serve generated image
    res.set({
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000',
    });
    res.send(imageBuffer);

  } catch (error) {
    console.error('Image generation request failed:', {
      error: error instanceof Error ? error.message : error,
      query: req.query,
      timestamp: new Date().toISOString(),
    });

    // On critical error, redirect to placeholder
    res.redirect(PLACEHOLDER_SVG);
  }
});

export default router;