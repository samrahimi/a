# Nanify JavaScript Library

Frontend library for transforming declarative image tags into AI-generated images at runtime.

## Overview

Nanify allows you to use simple HTML image tags with text prompts that are automatically transformed into API calls to generate AI images. Just add `type="prompt"` (or `mimetype="image/text-prompt"`) and a prompt attribute, and Nanify handles the rest.

## Installation

### Via Script Tag (Recommended for Quick Start)

```html
<script src="https://cdn.example.com/nanify.min.js" data-api-url="https://imaging.example.com" data-site-id="your-site-id"></script>
```

The library will automatically initialize and process all images on the page. By setting `data-site-id` on the script tag, you configure the site ID globally for all images on the page.

### Via NPM/Yarn

```bash
npm install @nanify/js-library
# or
yarn add @nanify/js-library
```

Then in your JavaScript:

```javascript
import { init } from '@nanify/js-library';

// Initialize with custom configuration
init({
  apiUrl: 'https://imaging.example.com',
  siteId: 'your-site-id',
  debug: true
});
```

## Basic Usage

### Simple Example (Global Site ID - Recommended)

With global site ID configured in the script tag, you don't need to add `site_id` to each image:

```html
<!-- Set site_id once in the script tag -->
<script src="https://cdn.example.com/nanify.min.js"
        data-api-url="https://imaging.example.com"
        data-site-id="mysite123"></script>

<!-- Then use images without site_id attribute -->
<img
  type="prompt"
  prompt="a cute cat playing with yarn"
  width="300"
  height="300"
  alt="A cute cat"
/>
```

You can also use the longer `mimetype="image/text-prompt"` syntax if you prefer - both work identically.

### Using Alt Text as Fallback

If you don't provide a `prompt` attribute, Nanify will use the `alt` text:

```html
<img
  type="prompt"
  alt="a beautiful sunset over mountains"
  width="400"
  height="300"
/>
```

### With Namespace

Organize your images with namespaces:

```html
<img
  type="prompt"
  prompt="hero image for homepage"
  namespace="homepage/hero"
  width="1200"
  height="600"
/>
```

### Disable Caching

By default, images are cached. To disable:

```html
<img
  type="prompt"
  prompt="dynamic content that changes"
  caching="false"
  width="300"
  height="300"
/>
```

### Override Global Site ID (if needed)

You can still override the global site_id per image if needed:

```html
<img
  type="prompt"
  prompt="image from a different site"
  site_id="different-site-id"
  width="300"
  height="300"
/>
```

## Attribute Reference

| Attribute | Required | Default | Description |
|-----------|----------|---------|-------------|
| `type` or `mimetype` | Yes | - | Use `type="prompt"` or `mimetype="image/text-prompt"` to mark images for processing |
| `prompt` | Conditional* | - | Text prompt for image generation |
| `alt` | Conditional* | - | Alternative text; used as prompt if `prompt` is missing |
| `site_id` | Conditional** | - | Your Nanify site identifier (can be set globally or per image) |
| `namespace` | No | - | Optional namespace for organizing images |
| `width` | No | - | Desired image width in pixels |
| `height` | No | - | Desired image height in pixels |
| `caching` | No | `"true"` | Enable/disable caching (`"true"` or `"false"`) |

\* Either `prompt` or `alt` must be provided. If neither is present, a grey placeholder will be shown.

\** `site_id` must be set either globally (via script tag `data-site-id` or init config) or on individual images. Per-image `site_id` overrides the global setting.

## Configuration Options

### Script Tag Configuration

Set the API URL and global site ID using data attributes:

```html
<script src="nanify.min.js"
        data-api-url="https://api.nanify.example.com"
        data-site-id="your-site-id"></script>
```

### Module Configuration

```javascript
import { init } from '@nanify/js-library';

init({
  // Base URL for the Nanify API
  apiUrl: 'https://api.nanify.example.com',
  
  // Global site ID for all images
  siteId: 'your-site-id',
  
  // Enable debug logging
  debug: true
});
```

### Configuration Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `apiUrl` | string | `"http://localhost:3001"` | Base URL for the Nanify API |
| `siteId` | string | `undefined` | Global site ID used for all images (can be overridden per image) |
| `debug` | boolean | `false` | Enable console debug logging |

## Complete Example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nanify Demo</title>
</head>
<body>
  <h1>Nanify Image Gallery</h1>
  
  <!-- Hero image with explicit prompt -->
  <img
    type="prompt"
    prompt="a majestic mountain landscape at sunrise"
    namespace="gallery/hero"
    width="800"
    height="400"
    alt="Mountain sunrise"
  />
  
  <!-- Image using alt text as prompt -->
  <img
    type="prompt"
    alt="a friendly robot waving hello"
    width="300"
    height="300"
  />
  
  <!-- Image without caching -->
  <img
    type="prompt"
    prompt="random abstract art"
    caching="false"
    width="400"
    height="400"
  />
  
  <!-- Load Nanify library with global site_id (must be at end of body or use defer) -->
  <script src="https://cdn.example.com/nanify.min.js"
          data-api-url="https://api.nanify.example.com"
          data-site-id="demo123"></script>
</body>
</html>
```

## How It Works

1. **Page Load**: When the DOM is ready, Nanify scans the page for images with `type="prompt"` or `mimetype="image/text-prompt"`
2. **Attribute Extraction**: For each matching image, it extracts the prompt, site_id, and other attributes
3. **URL Construction**: Builds an API URL with all parameters, replacing spaces in prompts with underscores
4. **Image Loading**: Sets the image's `src` to the API URL, which generates or retrieves the image
5. **Fallback**: If no prompt/alt is found or required attributes are missing, shows a grey placeholder

## API URL Format

Generated URLs follow this pattern:

```
https://api.example.com/image?prompt=a_cute_cat&site_id=mysite123&width=300&height=300&caching=true&namespace=gallery
```

## Browser Compatibility

- Modern browsers supporting ES2015+ (Chrome 51+, Firefox 54+, Safari 10+, Edge 15+)
- Requires native support for:
  - `URLSearchParams`
  - `querySelector` / `querySelectorAll`
  - `Promise` (for async operations)
  - DOM `DOMContentLoaded` event

## Error Handling

Nanify gracefully handles errors:

- **Missing prompt/alt**: Shows grey placeholder SVG
- **Missing site_id**: Logs warning and shows placeholder
- **Processing errors**: Logs to console and shows placeholder
- **Debug mode**: Enable with `debug: true` for detailed logging

## Development

### Building from Source

```bash
# Install dependencies
npm install

# Build the library
npm run build

# Watch mode for development
npm run dev

# Clean build artifacts
npm run clean
```

### Build Output

The build process generates three bundles:

- `dist/nanify.js` - UMD bundle with source maps
- `dist/nanify.esm.js` - ES Module bundle
- `dist/nanify.min.js` - Minified UMD bundle
- `dist/nanify.d.ts` - TypeScript type definitions

## License

MIT

## Support

For issues, questions, or contributions, please visit the GitHub repository.