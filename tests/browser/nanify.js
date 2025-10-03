(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
    typeof define === 'function' && define.amd ? define(['exports'], factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.Nanify = {}));
})(this, (function (exports) { 'use strict';

    /**
     * Nanify - Frontend library for transforming declarative image tags into AI-generated images
     *
     * This library automatically processes <img> tags with mimetype="image/text-prompt"
     * and transforms them into API calls to generate images from text prompts.
     */
    /**
     * Default configuration
     */
    const DEFAULT_CONFIG = {
        apiUrl: 'http://localhost:3001',
        debug: false,
    };
    /**
     * Global configuration
     */
    let config = { ...DEFAULT_CONFIG };
    /**
     * Grey placeholder SVG for images without prompts
     */
    const GREY_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23cccccc'/%3E%3C/svg%3E";
    /**
     * Log debug messages if debug mode is enabled
     */
    function debugLog(...args) {
        if (config.debug) {
            console.log('[Nanify]', ...args);
        }
    }
    /**
     * Log warnings
     */
    function warn(...args) {
        console.warn('[Nanify]', ...args);
    }
    /**
     * Get attributes from an image element
     */
    function getImageAttributes(img) {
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
    function buildApiUrl(prompt, attrs) {
        const params = new URLSearchParams();
        // Replace spaces with underscores in prompt
        const normalizedPrompt = prompt.replace(/\s+/g, '_');
        params.set('prompt', normalizedPrompt);
        // Add required site_id
        if (attrs.site_id) {
            params.set('site_id', attrs.site_id);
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
    function processImage(img) {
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
            // Check for required site_id
            if (!attrs.site_id) {
                warn('Missing required site_id attribute, using placeholder');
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
            // Optionally remove the mimetype attribute for cleanup
            img.removeAttribute('mimetype');
            debugLog('Successfully processed image with prompt:', promptText);
        }
        catch (error) {
            warn('Error processing image:', error);
            img.src = GREY_PLACEHOLDER;
        }
    }
    /**
     * Process all images with mimetype="image/text-prompt"
     */
    function processAllImages() {
        const images = document.querySelectorAll('img[mimetype="image/text-prompt"]');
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
    function init(userConfig) {
        // Merge user config with defaults
        if (userConfig) {
            config = { ...config, ...userConfig };
        }
        // If no user config provided, check for data-api-url on script tag
        if (!userConfig?.apiUrl) {
            const scriptTag = document.querySelector('script[data-api-url]');
            if (scriptTag) {
                const apiUrl = scriptTag.getAttribute('data-api-url');
                if (apiUrl) {
                    config.apiUrl = apiUrl;
                    debugLog('Using API URL from script tag:', apiUrl);
                }
            }
        }
        debugLog('Initializing with config:', config);
        // Process images when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', processAllImages);
        }
        else {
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
                    window.__nanify_initialized = true;
                }
            });
        }
        else {
            // DOM already loaded
            if (!window.hasOwnProperty('__nanify_initialized')) {
                init();
                window.__nanify_initialized = true;
            }
        }
    }
    // Export for UMD build
    var nanify = { init };

    exports.default = nanify;
    exports.init = init;

    Object.defineProperty(exports, '__esModule', { value: true });

}));
//# sourceMappingURL=nanify.js.map
