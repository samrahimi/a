# Nanify JavaScript Library

Frontend library for transforming declarative image tags into AI-generated images at runtime.

## Overview

Nanify allows you to use simple HTML image tags with text prompts that are automatically transformed into API calls to generate AI images. Just add the `mimetype="image/text-prompt"` attribute and a prompt, and Nanify handles the rest.

## Installation

### Via Script Tag (Recommended for Quick Start)

```html
<script src="https://cdn.example.com/nanify.min.js" data-api-url="https://imaging.example.com"></script>
```

The library will automatically initialize and process all images on the page.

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
  debug: true 
});
```

## Basic Usage

### Simple Example

```html
<img 
  mimetype="image/text-prompt" 
  prompt="a cute cat playing with yarn" 
  site_id="mysite123" 
  width="300" 
  height="300" 
  alt="A cute cat"
/>
```

### Using Alt Text as Fallback

If you don't provide a `prompt` attribute, Nanify will use the `alt` text:

```html
<img 
  mimetype="image/text-prompt" 
  alt="a beautiful sunset over mountains" 
  site_id="mysite123" 
  width="400" 
  height="300"
/>
```

### With Namespace

Organize your images with namespaces:

```html
<img 
  mimetype="image/text-prompt" 
  prompt="hero image for homepage" 
  site_id="mysite123" 
  namespace="homepage/hero"
  width="1200" 
  height="600"
/>
```

### Disable Caching

By default, images are cached. To disable:

```html
<img 
  mimetype="image/text-prompt" 
  prompt="dynamic content that changes" 
  site_id="mysite123" 
  caching="false"
  width="300" 
  height="300"
/>
```

## Attribute Reference

| Attribute | Required | Default | Description |
|-----------|----------|---------|-------------|
| `mimetype` | Yes | - | Must be `"image/text-prompt"` to be processed |
| `prompt` | Conditional* | - | Text prompt for image generation |
| `alt` | Conditional* | - | Alternative text; used as prompt if `prompt` is missing |
| `site_id` | Yes | - | Your Nanify site identifier |
| `namespace` | No | - | Optional namespace for organizing images |
| `width` | No | - | Desired image width in pixels |
| `height` | No | - | Desired image height in pixels |
| `caching` | No | `"true"` | Enable/disable caching (`"true"` or `"false"`) |

\* Either `prompt` or `alt` must be provided. If neither is present, a grey placeholder will be shown.

## Configuration Options

### Script Tag Configuration

Set the API URL using the `data-api-url` attribute:

```html
<script src="nanify.min.js" data-api-url="https://api.nanify.example.com"></script>
```

### Module Configuration

```javascript
import { init } from '@nanify/js-library';

init({
  // Base URL for the Nanify API
  apiUrl: 'https://api.nanify.example.com',
  
  // Enable debug logging
  debug: true
});
```

### Configuration Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `apiUrl` | string | `"http://localhost:3001"` | Base URL for the Nanify API |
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
    mimetype="image/text-prompt"
    prompt="a majestic mountain landscape at sunrise"
    site_id="demo123"
    namespace="gallery/hero"
    width="800"
    height="400"
    alt="Mountain sunrise"
  />
  
  <!-- Image using alt text as prompt -->
  <img 
    mimetype="image/text-prompt"
    alt="a friendly robot waving hello"
    site_id="demo123"
    width="300"
    height="300"
  />
  
  <!-- Image without caching -->
  <img 
    mimetype="image/text-prompt"
    prompt="random abstract art"
    site_id="demo123"
    caching="false"
    width="400"
    height="400"
  />
  
  <!-- Load Nanify library (must be at end of body or use defer) -->
  <script src="https://cdn.example.com/nanify.min.js" data-api-url="https://api.nanify.example.com"></script>
</body>
</html>
```

## How It Works

1. **Page Load**: When the DOM is ready, Nanify scans the page for images with `mimetype="image/text-prompt"`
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