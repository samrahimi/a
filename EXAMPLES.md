# Nanify Usage Examples

This document provides real-world usage examples for integrating Nanify into your applications.

## Table of Contents

- [Basic HTML Usage](#basic-html-usage)
- [React Usage](#react-usage)
- [Vue Usage](#vue-usage)
- [Direct API Usage](#direct-api-usage)
- [Advanced Configurations](#advanced-configurations)
- [Custom Styling](#custom-styling)
- [Namespace Organization](#namespace-organization)

## Basic HTML Usage

### Simple Image Generation

The simplest way to use Nanify is with the declarative `mimetype` attribute:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Nanify Simple Example</title>
</head>
<body>
    <h1>My Blog</h1>
    
    <!-- Declarative image generation -->
    <img 
        mimetype="image/text-prompt"
        site_id="your_site_id_here"
        prompt="A serene mountain landscape at sunset"
        alt="Mountain landscape"
    />
    
    <!-- Include Nanify library -->
    <script src="http://localhost:3001/nanify.js"></script>
</body>
</html>
```

### Multiple Images

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Image Gallery</title>
    <style>
        .gallery {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            padding: 20px;
        }
        .gallery img {
            width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>
    <h1>AI Image Gallery</h1>
    
    <div class="gallery">
        <img 
            mimetype="image/text-prompt"
            site_id="your_site_id"
            prompt="Modern minimalist living room"
            alt="Living room"
            width="512"
            height="512"
        />
        
        <img 
            mimetype="image/text-prompt"
            site_id="your_site_id"
            prompt="Cozy home office with plants"
            alt="Home office"
            width="512"
            height="512"
        />
        
        <img 
            mimetype="image/text-prompt"
            site_id="your_site_id"
            prompt="Scandinavian kitchen design"
            alt="Kitchen"
            width="512"
            height="512"
        />
    </div>
    
    <script src="http://localhost:3001/nanify.js"></script>
</body>
</html>
```

### With Custom Configuration

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Nanify Custom Config</title>
</head>
<body>
    <img 
        mimetype="image/text-prompt"
        site_id="your_site_id"
        namespace="blog"
        prompt="Tech startup office environment"
        alt="Office"
        width="1200"
        height="600"
    />
    
    <!-- Configure Nanify before auto-initialization -->
    <script src="http://localhost:3001/nanify.js" data-api-url="https://api.yoursite.com"></script>
    
    <!-- Or initialize manually -->
    <script>
        Nanify.init({
            apiUrl: 'https://api.yoursite.com',
            debug: true
        });
    </script>
</body>
</html>
```

## React Usage

### Basic React Component

```tsx
import React from 'react';

interface NanifyImageProps {
  siteId: string;
  prompt: string;
  namespace?: string;
  width?: number;
  height?: number;
  alt?: string;
  className?: string;
}

export const NanifyImage: React.FC<NanifyImageProps> = ({
  siteId,
  prompt,
  namespace,
  width = 512,
  height = 512,
  alt,
  className,
}) => {
  const apiUrl = process.env.REACT_APP_NANIFY_API_URL || 'http://localhost:3001';
  
  // Build query parameters
  const params = new URLSearchParams({
    site_id: siteId,
    prompt: prompt.replace(/\s+/g, '_'),
    ...(namespace && { namespace }),
    ...(width && { width: width.toString() }),
    ...(height && { height: height.toString() }),
  });
  
  const imageUrl = `${apiUrl}/image?${params.toString()}`;
  
  return (
    <img 
      src={imageUrl}
      alt={alt || prompt}
      className={className}
      loading="lazy"
    />
  );
};
```

### Usage in a Component

```tsx
import React from 'react';
import { NanifyImage } from './components/NanifyImage';

export const BlogPost: React.FC = () => {
  return (
    <article>
      <h1>10 Beautiful Landscapes</h1>
      
      <NanifyImage
        siteId="your_site_id"
        namespace="blog"
        prompt="A serene mountain landscape at sunset"
        alt="Mountain sunset"
        width={1200}
        height={600}
        className="hero-image"
      />
      
      <p>Blog post content...</p>
      
      <NanifyImage
        siteId="your_site_id"
        namespace="blog"
        prompt="Crystal clear lake reflecting mountains"
        alt="Mountain lake"
        width={800}
        height={400}
      />
    </article>
  );
};
```

### Advanced React Component with Loading State

```tsx
import React, { useState, useEffect } from 'react';

interface NanifyImageProps {
  siteId: string;
  prompt: string;
  namespace?: string;
  width?: number;
  height?: number;
  alt?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

export const NanifyImage: React.FC<NanifyImageProps> = ({
  siteId,
  prompt,
  namespace,
  width = 512,
  height = 512,
  alt,
  onLoad,
  onError,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    const apiUrl = process.env.REACT_APP_NANIFY_API_URL || 'http://localhost:3001';
    
    const params = new URLSearchParams({
      site_id: siteId,
      prompt: prompt.replace(/\s+/g, '_'),
      ...(namespace && { namespace }),
      ...(width && { width: width.toString() }),
      ...(height && { height: height.toString() }),
    });
    
    const url = `${apiUrl}/image?${params.toString()}`;
    setImageUrl(url);
  }, [siteId, prompt, namespace, width, height]);

  const handleLoad = () => {
    setLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    const err = new Error('Failed to load image');
    setError(err);
    setLoading(false);
    onError?.(err);
  };

  return (
    <div className="nanify-image-wrapper">
      {loading && (
        <div className="loading-placeholder">
          <span>Generating image...</span>
        </div>
      )}
      
      {error && (
        <div className="error-placeholder">
          <span>Failed to load image</span>
        </div>
      )}
      
      <img
        src={imageUrl}
        alt={alt || prompt}
        onLoad={handleLoad}
        onError={handleError}
        style={{ display: loading ? 'none' : 'block' }}
        loading="lazy"
      />
    </div>
  );
};
```

### React Gallery Example

```tsx
import React from 'react';
import { NanifyImage } from './components/NanifyImage';

const GALLERY_ITEMS = [
  { prompt: 'Modern minimalist living room', category: 'interior' },
  { prompt: 'Cozy reading nook with bookshelves', category: 'interior' },
  { prompt: 'Scandinavian kitchen design', category: 'interior' },
  { prompt: 'Serene meditation space', category: 'wellness' },
  { prompt: 'Home gym with equipment', category: 'fitness' },
  { prompt: 'Outdoor patio with plants', category: 'outdoor' },
];

export const ImageGallery: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {GALLERY_ITEMS.map((item, index) => (
        <div key={index} className="relative rounded-lg overflow-hidden shadow-lg">
          <NanifyImage
            siteId="your_site_id"
            namespace={item.category}
            prompt={item.prompt}
            alt={item.prompt}
            width={600}
            height={400}
            className="w-full h-auto"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-4">
            <p className="text-sm">{item.prompt}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
```

## Vue Usage

### Basic Vue Component

```vue
<template>
  <img 
    :src="imageUrl"
    :alt="alt || prompt"
    :class="className"
    loading="lazy"
  />
</template>

<script>
export default {
  name: 'NanifyImage',
  props: {
    siteId: {
      type: String,
      required: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    namespace: {
      type: String,
      default: '',
    },
    width: {
      type: Number,
      default: 512,
    },
    height: {
      type: Number,
      default: 512,
    },
    alt: {
      type: String,
      default: '',
    },
    className: {
      type: String,
      default: '',
    },
  },
  computed: {
    imageUrl() {
      const apiUrl = process.env.VUE_APP_NANIFY_API_URL || 'http://localhost:3001';
      const params = new URLSearchParams({
        site_id: this.siteId,
        prompt: this.prompt.replace(/\s+/g, '_'),
      });
      
      if (this.namespace) params.append('namespace', this.namespace);
      if (this.width) params.append('width', this.width.toString());
      if (this.height) params.append('height', this.height.toString());
      
      return `${apiUrl}/image?${params.toString()}`;
    },
  },
};
</script>
```

### Vue 3 Composition API

```vue
<template>
  <div class="nanify-image-wrapper">
    <div v-if="loading" class="loading-placeholder">
      <span>Generating image...</span>
    </div>
    
    <div v-if="error" class="error-placeholder">
      <span>{{ error }}</span>
    </div>
    
    <img
      v-show="!loading && !error"
      :src="imageUrl"
      :alt="alt || prompt"
      @load="handleLoad"
      @error="handleError"
      loading="lazy"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  siteId: string;
  prompt: string;
  namespace?: string;
  width?: number;
  height?: number;
  alt?: string;
}

const props = withDefaults(defineProps<Props>(), {
  namespace: '',
  width: 512,
  height: 512,
  alt: '',
});

const loading = ref(true);
const error = ref<string | null>(null);

const imageUrl = computed(() => {
  const apiUrl = import.meta.env.VITE_NANIFY_API_URL || 'http://localhost:3001';
  const params = new URLSearchParams({
    site_id: props.siteId,
    prompt: props.prompt.replace(/\s+/g, '_'),
  });
  
  if (props.namespace) params.append('namespace', props.namespace);
  if (props.width) params.append('width', props.width.toString());
  if (props.height) params.append('height', props.height.toString());
  
  return `${apiUrl}/image?${params.toString()}`;
});

const handleLoad = () => {
  loading.value = false;
};

const handleError = () => {
  error.value = 'Failed to load image';
  loading.value = false;
};
</script>

<style scoped>
.nanify-image-wrapper {
  position: relative;
  min-height: 200px;
}

.loading-placeholder,
.error-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  background: #f0f0f0;
  border-radius: 8px;
}
</style>
```

### Vue Gallery Component

```vue
<template>
  <div class="gallery">
    <NanifyImage
      v-for="(item, index) in galleryItems"
      :key="index"
      :site-id="siteId"
      :namespace="item.category"
      :prompt="item.prompt"
      :alt="item.prompt"
      :width="600"
      :height="400"
      class="gallery-item"
    />
  </div>
</template>

<script setup lang="ts">
import NanifyImage from './NanifyImage.vue';

const siteId = 'your_site_id';

const galleryItems = [
  { prompt: 'Modern office workspace', category: 'workplace' },
  { prompt: 'Creative studio environment', category: 'workplace' },
  { prompt: 'Collaborative meeting space', category: 'workplace' },
  { prompt: 'Minimalist home office', category: 'home' },
];
</script>

<style scoped>
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  padding: 20px;
}

.gallery-item {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
```

## Direct API Usage

### JavaScript Fetch

```javascript
async function generateImage(siteId, prompt, options = {}) {
  const apiUrl = 'http://localhost:3001';
  
  const params = new URLSearchParams({
    site_id: siteId,
    prompt: prompt.replace(/\s+/g, '_'),
    ...options,
  });
  
  try {
    const response = await fetch(`${apiUrl}/image?${params.toString()}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error.message);
    }
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Failed to generate image:', error);
    throw error;
  }
}

// Usage
generateImage('your_site_id', 'A beautiful sunset', {
  namespace: 'blog',
  width: '1200',
  height: '600',
})
  .then(imageUrl => {
    document.querySelector('#my-image').src = imageUrl;
  })
  .catch(error => {
    console.error('Error:', error);
  });
```

### Node.js Server-Side

```javascript
const fetch = require('node-fetch');
const fs = require('fs').promises;

async function downloadImage(siteId, prompt, outputPath) {
  const apiUrl = 'http://localhost:3001';
  const params = new URLSearchParams({
    site_id: siteId,
    prompt: prompt.replace(/\s+/g, '_'),
  });
  
  try {
    const response = await fetch(`${apiUrl}/image?${params.toString()}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(`API Error: ${error.error.message}`);
    }
    
    const buffer = await response.buffer();
    await fs.writeFile(outputPath, buffer);
    
    console.log(`Image saved to ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error('Failed to download image:', error);
    throw error;
  }
}

// Usage
downloadImage('your_site_id', 'A futuristic cityscape', './output.png')
  .then(path => console.log('Success:', path))
  .catch(err => console.error('Error:', err));
```

### Batch Image Generation

```javascript
async function generateMultipleImages(siteId, prompts) {
  const apiUrl = 'http://localhost:3001';
  const results = [];
  
  for (const prompt of prompts) {
    try {
      const params = new URLSearchParams({
        site_id: siteId,
        prompt: prompt.replace(/\s+/g, '_'),
      });
      
      const response = await fetch(`${apiUrl}/image?${params.toString()}`);
      
      if (response.ok) {
        const blob = await response.blob();
        results.push({
          prompt,
          url: URL.createObjectURL(blob),
          success: true,
        });
      } else {
        const error = await response.json();
        results.push({
          prompt,
          error: error.error.message,
          success: false,
        });
      }
      
      // Add delay to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      results.push({
        prompt,
        error: error.message,
        success: false,
      });
    }
  }
  
  return results;
}

// Usage
const prompts = [
  'Modern living room',
  'Cozy bedroom',
  'Minimalist kitchen',
  'Home office setup',
];

generateMultipleImages('your_site_id', prompts)
  .then(results => {
    results.forEach(result => {
      if (result.success) {
        console.log(`✓ ${result.prompt}: ${result.url}`);
      } else {
        console.error(`✗ ${result.prompt}: ${result.error}`);
      }
    });
  });
```

## Advanced Configurations

### Dynamic Site Selection

```javascript
// Select site based on environment
const siteId = process.env.NODE_ENV === 'production' 
  ? process.env.REACT_APP_NANIFY_SITE_ID_PROD
  : process.env.REACT_APP_NANIFY_SITE_ID_DEV;

const NanifyImage = ({ prompt }) => {
  const imageUrl = `${API_URL}/image?site_id=${siteId}&prompt=${prompt}`;
  return <img src={imageUrl} alt={prompt} />;
};
```

### Conditional Caching

```javascript
// Disable caching for dynamic content
function getImageUrl(siteId, prompt, isDynamic = false) {
  const params = new URLSearchParams({
    site_id: siteId,
    prompt: prompt.replace(/\s+/g, '_'),
    caching: isDynamic ? 'false' : 'true',
  });
  
  return `${API_URL}/image?${params.toString()}`;
}

// Usage
const staticImageUrl = getImageUrl('site123', 'Company logo', false);
const dynamicImageUrl = getImageUrl('site123', 'Daily quote', true);
```

### Error Handling with Fallback

```javascript
function ImageWithFallback({ siteId, prompt, fallbackSrc }) {
  const [src, setSrc] = useState('');
  const [error, setError] = useState(false);
  
  useEffect(() => {
    const params = new URLSearchParams({
      site_id: siteId,
      prompt: prompt.replace(/\s+/g, '_'),
    });
    setSrc(`${API_URL}/image?${params.toString()}`);
  }, [siteId, prompt]);
  
  const handleError = () => {
    setError(true);
    if (fallbackSrc) {
      setSrc(fallbackSrc);
    }
  };
  
  return (
    <img 
      src={src} 
      alt={prompt}
      onError={handleError}
      className={error ? 'image-error' : ''}
    />
  );
}
```

### Retry Logic

```javascript
async function generateImageWithRetry(siteId, prompt, maxRetries = 3) {
  const apiUrl = 'http://localhost:3001';
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const params = new URLSearchParams({
        site_id: siteId,
        prompt: prompt.replace(/\s+/g, '_'),
      });
      
      const response = await fetch(`${apiUrl}/image?${params.toString()}`);
      
      if (response.ok) {
        return await response.blob();
      }
      
      if (response.status === 402) {
        throw new Error('Insufficient credits');
      }
      
      if (attempt === maxRetries) {
        throw new Error('Max retries reached');
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
    }
  }
}
```

## Custom Styling

### Responsive Images

```html
<style>
  .responsive-image {
    width: 100%;
    height: auto;
    max-width: 1200px;
    margin: 0 auto;
    display: block;
  }
  
  @media (max-width: 768px) {
    .responsive-image {
      max-width: 100%;
    }
  }
</style>

<img 
  mimetype="image/text-prompt"
  site_id="your_site_id"
  prompt="Wide landscape panorama"
  alt="Landscape"
  class="responsive-image"
/>
```

### Loading Animation

```css
.image-loading {
  position: relative;
  min-height: 300px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.image-loaded {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

### Grid Layout

```html
<style>
  .image-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    padding: 20px;
  }
  
  .image-grid img {
    width: 100%;
    height: 250px;
    object-fit: cover;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
  }
  
  .image-grid img:hover {
    transform: scale(1.05);
  }
</style>

<div class="image-grid">
  <img mimetype="image/text-prompt" site_id="site123" prompt="Modern architecture" />
  <img mimetype="image/text-prompt" site_id="site123" prompt="Urban landscape" />
  <img mimetype="image/text-prompt" site_id="site123" prompt="Interior design" />
</div>
```

## Namespace Organization

### E-commerce Site

```javascript
// Product images
<NanifyImage
  siteId="ecommerce_site"
  namespace="products"
  prompt="Modern leather sofa"
  width={800}
  height={800}
/>

// Category banners
<NanifyImage
  siteId="ecommerce_site"
  namespace="categories"
  prompt="Furniture collection banner"
  width={1920}
  height={400}
/>

// Marketing content
<NanifyImage
  siteId="ecommerce_site"
  namespace="marketing"
  prompt="Summer sale promotion"
  width={1200}
  height={600}
/>
```

### Blog Platform

```javascript
// Hero images
<NanifyImage
  siteId="blog_site"
  namespace="hero"
  prompt="Technology and innovation"
  width={1920}
  height={1080}
/>

// Article thumbnails
<NanifyImage
  siteId="blog_site"
  namespace="thumbnails"
  prompt="AI and machine learning concept"
  width={400}
  height={300}
/>

// Author avatars
<NanifyImage
  siteId="blog_site"
  namespace="authors"
  prompt="Professional headshot"
  width={200}
  height={200}
/>
```

### Portfolio Site

```javascript
// Project showcases
<NanifyImage
  siteId="portfolio_site"
  namespace="projects"
  prompt="Web design project mockup"
  width={1200}
  height={800}
/>

// About section
<NanifyImage
  siteId="portfolio_site"
  namespace="about"
  prompt="Creative workspace"
  width={800}
  height={600}
/>

// Testimonials background
<NanifyImage
  siteId="portfolio_site"
  namespace="backgrounds"
  prompt="Subtle gradient background"
  width={1920}
  height={1080}
/>
```

---

## Best Practices

1. **Always set alt text** for accessibility
2. **Use namespaces** to organize images by category
3. **Leverage caching** to reduce costs and improve performance
4. **Handle errors gracefully** with fallback images
5. **Set appropriate dimensions** for your use case
6. **Use lazy loading** for images below the fold
7. **Monitor your credits** to avoid service interruption
8. **Test prompts** to get desired results

## Need More Help?

- **API Reference:** See [api/API.md](api/API.md)
- **Getting Started:** See [GETTING_STARTED.md](GETTING_STARTED.md)
- **Project Docs:** See [PROJECT.md](PROJECT.md)

---

**Version:** 1.0.0  
**Last Updated:** October 2025