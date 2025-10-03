# Nanify API Documentation

## Base URL

**Development:** `http://localhost:3001`  
**Production:** `https://api.yourdomain.com`

## Authentication

The Nanify API uses site-based authentication. Each request must include a valid `site_id` parameter that corresponds to a registered site in your account.

## Rate Limiting

- **Window:** 15 minutes
- **Max Requests:** 100 requests per IP address per window
- **Response Header:** `X-RateLimit-Remaining` shows requests remaining

When rate limit is exceeded:
```json
{
  "error": "Too many requests, please try again later."
}
```

## Endpoints

### 1. Health Check

Check if the API service is running and healthy.

**Endpoint:** `GET /health`

**Authentication:** None required

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-10-03T20:00:00.000Z",
  "environment": "production",
  "version": "1.0.0"
}
```

**Status Codes:**
- `200 OK` - Service is healthy
- `503 Service Unavailable` - Service is experiencing issues

**Example:**

```bash
curl http://localhost:3001/health
```

---

### 2. Generate Image

Generate an AI image based on a text prompt. This endpoint supports intelligent caching - identical prompts return cached images without consuming credits.

**Endpoint:** `GET /image`

**Method:** GET

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `site_id` | string | Yes | Your site identifier |
| `prompt` | string | Yes | Image description (underscores converted to spaces) |
| `namespace` | string | No | Namespace for categorization (e.g., "blog", "products") |
| `width` | integer | No | Desired width in pixels (stored for future use) |
| `height` | integer | No | Desired height in pixels (stored for future use) |
| `caching` | boolean | No | Enable caching (default: true). Set to "false" to force regeneration |

**Headers:**

| Header | Description |
|--------|-------------|
| `Origin` | Required for origin validation (except localhost) |
| `Referer` | Alternative to Origin for validation |

**Response:**

**Success (200 OK):**
- **Content-Type:** `image/png`
- **Cache-Control:** `public, max-age=31536000` (1 year)
- **Body:** PNG image binary data

**Cached Response:**
- Same as success, but served from cache
- No credits deducted
- View count incremented

**Error Responses:**

**400 Bad Request** - Missing required parameters
```json
{
  "success": false,
  "error": {
    "message": "Missing required parameter: site_id",
    "code": "MISSING_SITE_ID"
  }
}
```

```json
{
  "success": false,
  "error": {
    "message": "Missing required parameter: prompt",
    "code": "MISSING_PROMPT"
  }
}
```

**401 Unauthorized** - Invalid site_id
```json
{
  "success": false,
  "error": {
    "message": "Invalid site_id",
    "code": "INVALID_SITE_ID"
  }
}
```

**402 Payment Required** - Insufficient credits
```json
{
  "success": false,
  "error": {
    "message": "Insufficient credits",
    "code": "INSUFFICIENT_CREDITS"
  }
}
```

**403 Forbidden** - Origin not allowed
```json
{
  "success": false,
  "error": {
    "message": "Origin not allowed",
    "code": "ORIGIN_NOT_ALLOWED"
  }
}
```

**429 Too Many Requests** - Rate limit exceeded
```json
{
  "error": "Too many requests, please try again later."
}
```

**500 Internal Server Error** - Generation failed
- Redirects to grey placeholder SVG

**Status Codes:**
- `200 OK` - Image generated or served from cache
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Invalid site_id
- `402 Payment Required` - Insufficient credits
- `403 Forbidden` - Origin not whitelisted
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

**Examples:**

**Basic Request:**
```bash
curl "http://localhost:3001/image?site_id=abc123&prompt=A_beautiful_sunset_over_mountains"
```

**With Dimensions:**
```bash
curl "http://localhost:3001/image?site_id=abc123&prompt=Modern_website_hero_image&width=1200&height=600"
```

**With Namespace:**
```bash
curl "http://localhost:3001/image?site_id=abc123&prompt=Product_showcase&namespace=ecommerce"
```

**Disable Caching:**
```bash
curl "http://localhost:3001/image?site_id=abc123&prompt=Random_artwork&caching=false"
```

**HTML img Tag:**
```html
<img src="http://localhost:3001/image?site_id=abc123&prompt=A_serene_landscape" 
     alt="Serene landscape" />
```

**JavaScript Fetch:**
```javascript
const imageUrl = `http://localhost:3001/image?site_id=abc123&prompt=A_cute_cat`;
const response = await fetch(imageUrl);
const blob = await response.blob();
const objectUrl = URL.createObjectURL(blob);
document.querySelector('img').src = objectUrl;
```

---

### 3. Static Files

Serve cached images and static assets.

**Endpoint:** `GET /public/*`

**Authentication:** None required

**Response:**

- **Content-Type:** Varies (image/png, etc.)
- **Cache-Control:** `public, max-age=31536000` (1 year)
- **ETag:** Included for cache validation

**Example:**

```bash
curl http://localhost:3001/public/cached-image-hash.png
```

---

## Caching Behavior

### How Caching Works

1. **Cache Key Generation:**
   - Combines: `prompt + site_id + namespace`
   - Hashed using SHA-256 for consistent lookups

2. **Cache Check:**
   - Checks both filesystem and database
   - If cached, serves immediately without credit deduction
   - Increments view count for analytics

3. **Cache Storage:**
   - Images stored in `api/public/` directory
   - Metadata stored in PostgreSQL database
   - Automatic cache headers for browser/CDN caching

4. **Cache Bypass:**
   - Set `caching=false` to force regeneration
   - Useful for testing or getting fresh variations

### Cache Benefits

- **Cost Savings:** Repeated prompts don't consume credits
- **Performance:** Cached images served instantly
- **Reliability:** Reduces dependency on AI API
- **Analytics:** Track which images are most viewed

---

## Credits System

### Credit Costs

- **Image Generation:** 1 credit per image
- **Cached Image:** 0 credits (free)

### Credit Deduction

Credits are deducted immediately when a new image is generated:

1. Check user has sufficient credits
2. Generate image
3. Deduct 1 credit
4. Save image to cache
5. Return image

### Insufficient Credits

When credits run out, the API returns `402 Payment Required`. Users must purchase more credits through the dashboard to continue generating images.

---

## Origin Validation

To prevent unauthorized use, the API validates the request origin against your site's whitelist.

### Configuration

Set allowed origins in your site settings (dashboard):
```
https://yourdomain.com
https://www.yourdomain.com
http://localhost:3000
```

### Validation Rules

1. **Localhost Bypass:** Requests from `localhost` or `127.0.0.1` are always allowed (development)
2. **Origin Checking:** For production, origin must match whitelist
3. **Wildcard Support:** Use `*.yourdomain.com` for subdomains

### Headers Checked

The API checks these headers (in order):
1. `Origin` header
2. `Referer` header

### Failed Validation

Returns `403 Forbidden` with:
```json
{
  "success": false,
  "error": {
    "message": "Origin not allowed",
    "code": "ORIGIN_NOT_ALLOWED"
  }
}
```

---

## Error Handling

### Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `MISSING_SITE_ID` | 400 | site_id parameter is missing |
| `MISSING_PROMPT` | 400 | prompt parameter is missing |
| `INVALID_SITE_ID` | 401 | site_id does not exist |
| `INSUFFICIENT_CREDITS` | 402 | User has no credits remaining |
| `ORIGIN_NOT_ALLOWED` | 403 | Request origin not whitelisted |

### Placeholder Image

On critical errors (500), the API redirects to a grey placeholder SVG:

```svg
<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="#cccccc"/>
  <text x="50%" y="50%" text-anchor="middle" fill="#666666">
    Image generation failed
  </text>
</svg>
```

---

## Best Practices

### 1. Use Caching

Always enable caching (default) for:
- Repeated prompts
- Static content
- Production deployments

Disable caching only for:
- Testing variations
- Dynamic content requiring freshness

### 2. Optimize Prompts

**Good prompts:**
- Descriptive and specific
- Include style if needed
- Use underscores for spaces in URLs

**Examples:**
```
A_modern_minimalist_website_hero_image_with_blue_gradient
Professional_headshot_of_a_business_person_in_office
Vibrant_sunset_over_ocean_waves_photorealistic
```

### 3. Handle Errors Gracefully

```javascript
async function loadImage(siteId, prompt) {
  try {
    const url = `${API_URL}/image?site_id=${siteId}&prompt=${prompt}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      const error = await response.json();
      console.error('Image generation failed:', error);
      // Show placeholder or default image
      return DEFAULT_IMAGE_URL;
    }
    
    return URL.createObjectURL(await response.blob());
  } catch (error) {
    console.error('Network error:', error);
    return DEFAULT_IMAGE_URL;
  }
}
```

### 4. Monitor Credits

Check credit balance before generating images:

```javascript
// In your dashboard or app
const credits = await getUserCredits();
if (credits < 10) {
  showLowCreditWarning();
}
```

### 5. Use Namespaces

Organize images by namespace:
- `blog` - Blog post images
- `products` - Product images
- `hero` - Hero/banner images
- `thumbnails` - Thumbnail images

Benefits:
- Better organization
- Easier analytics
- Separate caching per category

### 6. Set Appropriate Dimensions

While not yet used for generation, set width/height for future compatibility:

```javascript
const url = `/image?site_id=${siteId}&prompt=${prompt}&width=1200&height=600`;
```

---

## Rate Limiting Details

### Default Limits

```javascript
{
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  standardHeaders: true,       // Return rate limit info in headers
  legacyHeaders: false,
}
```

### Response Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1633024800
```

### Exceeding Limits

When limit is exceeded, all requests return:
```
HTTP 429 Too Many Requests
{
  "error": "Too many requests, please try again later."
}
```

### Best Practices

1. **Cache on client:** Store generated images client-side
2. **Batch requests:** Generate multiple images efficiently
3. **Use caching parameter:** Leverage server-side caching
4. **Monitor headers:** Track remaining quota

---

## CORS Configuration

The API supports CORS for browser-based requests.

### Allowed Origins

Configured via `ALLOWED_ORIGINS` environment variable:
```
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Allowed Methods

- GET
- POST
- OPTIONS

### Allowed Headers

- Content-Type
- Authorization
- X-API-Key (for future use)

### Credentials

- Credentials: `false` (no cookies/auth sent)

---

## Integration Examples

### HTML Direct Usage

```html
<!DOCTYPE html>
<html>
<head>
    <title>Nanify Example</title>
</head>
<body>
    <h1>Gallery</h1>
    
    <!-- Direct img src usage -->
    <img src="http://localhost:3001/image?site_id=abc123&prompt=Mountain_landscape" 
         alt="Mountain landscape" />
    
    <img src="http://localhost:3001/image?site_id=abc123&prompt=Ocean_sunset" 
         alt="Ocean sunset" />
</body>
</html>
```

### React Component

```javascript
import React, { useState, useEffect } from 'react';

function NanifyImage({ siteId, prompt, alt }) {
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams({
      site_id: siteId,
      prompt: prompt.replace(/ /g, '_'),
    });

    const url = `${process.env.REACT_APP_API_URL}/image?${params}`;
    
    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load image');
        return response.blob();
      })
      .then(blob => {
        setImageUrl(URL.createObjectURL(blob));
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [siteId, prompt]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <img src={imageUrl} alt={alt} />;
}

export default NanifyImage;
```

### Vue Component

```vue
<template>
  <div>
    <img v-if="imageUrl" :src="imageUrl" :alt="alt" />
    <div v-else-if="loading">Loading...</div>
    <div v-else-if="error">Error: {{ error }}</div>
  </div>
</template>

<script>
export default {
  props: {
    siteId: String,
    prompt: String,
    alt: String,
  },
  data() {
    return {
      imageUrl: '',
      loading: true,
      error: null,
    };
  },
  mounted() {
    this.loadImage();
  },
  methods: {
    async loadImage() {
      try {
        const params = new URLSearchParams({
          site_id: this.siteId,
          prompt: this.prompt.replace(/ /g, '_'),
        });

        const url = `${process.env.VUE_APP_API_URL}/image?${params}`;
        const response = await fetch(url);

        if (!response.ok) throw new Error('Failed to load image');

        const blob = await response.blob();
        this.imageUrl = URL.createObjectURL(blob);
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
```

### Node.js Server-Side

```javascript
const fetch = require('node-fetch');
const fs = require('fs');

async function downloadImage(siteId, prompt, outputPath) {
  const params = new URLSearchParams({
    site_id: siteId,
    prompt: prompt.replace(/ /g, '_'),
  });

  const url = `http://localhost:3001/image?${params}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`API Error: ${error.error.message}`);
  }

  const buffer = await response.buffer();
  fs.writeFileSync(outputPath, buffer);
  console.log(`Image saved to ${outputPath}`);
}

// Usage
downloadImage('abc123', 'A beautiful landscape', './output.png')
  .catch(console.error);
```

---

## Troubleshooting

### Issue: Origin Not Allowed

**Symptom:** Getting 403 Forbidden error

**Solution:**
1. Check your site's origin whitelist in the dashboard
2. Add the requesting origin (e.g., `https://yourdomain.com`)
3. For development, `localhost` should work automatically

### Issue: Insufficient Credits

**Symptom:** Getting 402 Payment Required error

**Solution:**
1. Log into the dashboard
2. Go to Credits section
3. Purchase more credits

### Issue: Rate Limited

**Symptom:** Getting 429 Too Many Requests error

**Solution:**
1. Wait 15 minutes for limit to reset
2. Implement client-side caching
3. Use the server-side caching feature

### Issue: Invalid Site ID

**Symptom:** Getting 401 Unauthorized error

**Solution:**
1. Verify your site_id in the dashboard
2. Ensure you're using the correct site_id parameter
3. Check that the site hasn't been deleted

### Issue: Slow Response

**Symptom:** Image generation takes too long

**Solution:**
1. First request is slow (AI generation)
2. Subsequent identical requests are fast (cached)
3. Use simpler prompts for faster generation
4. Consider pre-generating common images

---

## API Limits & Quotas

| Limit Type | Value | Notes |
|------------|-------|-------|
| Rate Limit | 100 req/15 min | Per IP address |
| Max Prompt Length | 1000 characters | Enforced at validation |
| Image Format | PNG only | Currently supported |
| Cache Duration | Permanent | Images cached indefinitely |
| Max Concurrent Requests | Limited by server | Use rate limit headers |

---

## Support

For API support:
- **Documentation:** This file and [GETTING_STARTED.md](../GETTING_STARTED.md)
- **Issues:** GitHub Issues
- **Email:** support@nanify.io

---

**API Version:** 1.0.0  
**Last Updated:** October 2025  
**Base URL:** `http://localhost:3001` (development)