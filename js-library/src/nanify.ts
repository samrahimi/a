/**
 * Nanify - Frontend library for transforming declarative image tags into AI-generated images
 *
 * This library automatically processes <img> tags with mimetype="image/text-prompt" or type="prompt"
 * and transforms them into API calls to generate images from text prompts.
 */

/**
 * Configuration options for Nanify
 */
export interface NanifyConfig {
  /** Base URL for the Nanify API. Defaults to http://localhost:3001 */
  apiUrl?: string;
  /** Global site ID to use for all images (can be overridden per image) */
  siteId?: string;
  /** Whether to enable debug logging */
  debug?: boolean;
}

/**
 * Attributes expected on image tags
 */
interface ImageAttributes {
  prompt?: string;
  alt?: string;
  site_id?: string;
  namespace?: string;
  width?: string;
  height?: string;
  caching?: string;
}

/**
 * Default configuration
 */
const DEFAULT_CONFIG: NanifyConfig & { apiUrl: string; debug: boolean } = {
  apiUrl: 'http://localhost:3001',
  debug: false,
  siteId: undefined,
};

/**
 * Global configuration
 */
let config: NanifyConfig & { apiUrl: string; debug: boolean } = { ...DEFAULT_CONFIG };

/**
 * Grey placeholder SVG for images without prompts
 */
const GREY_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23cccccc'/%3E%3C/svg%3E";

/**
 * Log debug messages if debug mode is enabled
 */
function debugLog(...args: any[]): void {
  if (config.debug) {
    console.log('[Nanify]', ...args);
  }
}

/**
 * Log warnings
 */
function warn(...args: any[]): void {
  console.warn('[Nanify]', ...args);
}

/**
 * Get attributes from an image element
 */
function getImageAttributes(img: HTMLImageElement): ImageAttributes {
  return {
    prompt: img.getAttribute('prompt') || undefined,
    alt: img.getAttribute('alt') || undefined,
    site_id: img.getAttribute('site_id') || undefined,
    namespace: img.getAttribute('namespace') || undefined,
    width: img.getAttribute('width') || undefined,
    height: img.getAttribute('height') || undefined,
    caching: img.getAttribute('caching') || undefined,
  };
}

/**
 * Build the API URL for image generation
 */
function buildApiUrl(prompt: string, attrs: ImageAttributes): string {
  const params = new URLSearchParams();
  
  // Replace spaces with underscores in prompt
  const normalizedPrompt = prompt.replace(/\s+/g, '_');
  params.set('prompt', normalizedPrompt);
  
  // Add required site_id (use global config if not specified on image)
  const siteId = attrs.site_id || config.siteId;
  if (siteId) {
    params.set('site_id', siteId);
  }
  
  // Add optional parameters
  if (attrs.namespace) {
    params.set('namespace', attrs.namespace);
  }
  
  if (attrs.width) {
    params.set('width', attrs.width);
  }
  
  if (attrs.height) {
    params.set('height', attrs.height);
  }
  
  // Add caching parameter (defaults to true if not specified)
  const caching = attrs.caching !== undefined ? attrs.caching : 'true';
  params.set('caching', caching);
  
  return `${config.apiUrl}/image?${params.toString()}`;
}

/**
 * Process a single image element
 */
function processImage(img: HTMLImageElement): void {
  try {
    const attrs = getImageAttributes(img);
    
    // Determine the prompt text
    let promptText = attrs.prompt || attrs.alt;
    
    if (!promptText) {
      // No prompt or alt text - use grey placeholder
      debugLog('No prompt or alt text found for image, using placeholder');
      img.src = GREY_PLACEHOLDER;
      return;
    }
    
    // Check for required site_id (from attribute or global config)
    const siteId = attrs.site_id || config.siteId;
    if (!siteId) {
      warn('Missing required site_id (not set globally or on image), using placeholder');
      img.src = GREY_PLACEHOLDER;
      return;
    }
    
    // Build and set the API URL
    const apiUrl = buildApiUrl(promptText, attrs);
    debugLog('Setting image src to:', apiUrl);
    img.src = apiUrl;
    
    // Preserve or set alt text
    if (!img.hasAttribute('alt') && attrs.prompt) {
      img.alt = attrs.prompt;
    }
    
    // Optionally remove the mimetype or type attribute for cleanup
    img.removeAttribute('mimetype');
    img.removeAttribute('type');
    
    debugLog('Successfully processed image with prompt:', promptText);
  } catch (error) {
    warn('Error processing image:', error);
    img.src = GREY_PLACEHOLDER;
  }
}

/**
 * Process all images with mimetype="image/text-prompt" or type="prompt"
 */
function processAllImages(): void {
  const images = document.querySelectorAll('img[mimetype="image/text-prompt"], img[type="prompt"]');
  debugLog(`Found ${images.length} image(s) to process`);
  
  images.forEach((img) => {
    if (img instanceof HTMLImageElement) {
      processImage(img);
    }
  });
}

/**
 * Initialize Nanify and process images
 */
export function init(userConfig?: NanifyConfig): void {
  // Merge user config with defaults
  if (userConfig) {
    config = { ...config, ...userConfig };
  }
  
  // If no user config provided, check for data attributes on script tag
  if (!userConfig?.apiUrl || !userConfig?.siteId) {
    const scriptTag = document.querySelector('script[data-api-url], script[data-site-id]');
    if (scriptTag) {
      if (!userConfig?.apiUrl) {
        const apiUrl = scriptTag.getAttribute('data-api-url');
        if (apiUrl) {
          config.apiUrl = apiUrl;
          debugLog('Using API URL from script tag:', apiUrl);
        }
      }
      if (!userConfig?.siteId) {
        const siteId = scriptTag.getAttribute('data-site-id');
        if (siteId) {
          config.siteId = siteId;
          debugLog('Using site ID from script tag:', siteId);
        }
      }
    }
  }
  
  debugLog('Initializing with config:', config);
  
  // Process images when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processAllImages);
  } else {
    // DOM is already ready
    processAllImages();
  }
}

/**
 * Auto-initialize if loaded as a script tag (not as a module)
 */
if (typeof window !== 'undefined') {
  // Check if we're in a browser environment
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      // Auto-init only if not already initialized via module import
      if (!window.hasOwnProperty('__nanify_initialized')) {
        init();
        (window as any).__nanify_initialized = true;
      }
    });
  } else {
    // DOM already loaded
    if (!window.hasOwnProperty('__nanify_initialized')) {
      init();
      (window as any).__nanify_initialized = true;
    }
  }
}

// Export for UMD build
export default { init };