/**
 * Origin Validation Utility
 * 
 * Validates request origins against a whitelist to ensure
 * only authorized domains can access the API.
 */

/**
 * Check if a request origin is allowed based on whitelist
 * 
 * Features:
 * - localhost and 127.0.0.1 are always allowed for development
 * - Supports wildcard subdomain matching (*.example.com)
 * - Supports comma-separated domain lists
 * - Supports "*" to allow all origins
 * 
 * @param requestOrigin - The origin from the request header
 * @param whitelist - Comma-separated list of allowed domains or "*"
 * @returns true if origin is allowed, false otherwise
 */
export function isOriginAllowed(
  requestOrigin: string,
  whitelist: string
): boolean {
  // Always allow localhost and 127.0.0.1 for development
  if (
    requestOrigin.includes('localhost') ||
    requestOrigin.includes('127.0.0.1')
  ) {
    return true;
  }

  // If whitelist is "*", allow all origins
  if (whitelist.trim() === '*') {
    return true;
  }

  // Parse whitelist into array of domains
  const allowedDomains = whitelist
    .split(',')
    .map(domain => domain.trim())
    .filter(domain => domain.length > 0);

  // Extract hostname from origin URL
  let originHostname: string;
  try {
    const url = new URL(requestOrigin);
    originHostname = url.hostname;
  } catch (error) {
    // Invalid URL format
    console.warn('Invalid origin URL format:', requestOrigin);
    return false;
  }

  // Check each allowed domain
  for (const allowedDomain of allowedDomains) {
    // Check for exact match
    if (originHostname === allowedDomain) {
      return true;
    }

    // Check for wildcard subdomain match (*.example.com)
    if (allowedDomain.startsWith('*.')) {
      const baseDomain = allowedDomain.substring(2); // Remove "*."
      
      // Check if origin ends with the base domain
      if (originHostname.endsWith(baseDomain)) {
        // Ensure it's actually a subdomain (has a dot before the base domain)
        const beforeBaseDomain = originHostname.substring(
          0,
          originHostname.length - baseDomain.length
        );
        
        // Valid if there's a subdomain before the base domain
        if (beforeBaseDomain.endsWith('.')) {
          return true;
        }
      }
    }
  }

  // Origin not found in whitelist
  return false;
}

/**
 * Extract origin from request
 * 
 * Checks both 'origin' and 'referer' headers to determine request origin.
 * 
 * @param req - Express request object
 * @returns Origin string or null if not found
 */
export function getRequestOrigin(req: any): string | null {
  // Try 'origin' header first (most reliable)
  if (req.headers.origin) {
    return req.headers.origin;
  }

  // Fall back to 'referer' header
  if (req.headers.referer) {
    try {
      const url = new URL(req.headers.referer);
      return `${url.protocol}//${url.host}`;
    } catch (error) {
      // Invalid referer URL
      return null;
    }
  }

  // No origin found
  return null;
}