# PROJECT.md

## 1. Project Overview

### Description
A declarative generative imaging service that provides a comprehensive API for generating, managing, and delivering AI-generated images. The service combines a powerful backend API with an intuitive admin dashboard and a developer-friendly JavaScript library for seamless integration into web applications.

### Key Features
- **Declarative Image Generation**: Define image parameters declaratively using a simple API
- **Multi-Model Support**: Leverage Google's Gemini AI for high-quality image generation
- **CDN Integration**: Automatic image storage and delivery via Cloudflare R2
- **Admin Dashboard**: Manage generations, monitor usage, and control API keys
- **Developer Library**: Easy-to-use JavaScript/TypeScript SDK for frontend integration
- **Usage Tracking**: Monitor API usage and generation history
- **Flexible Pricing**: Support for both free tier and premium features

### Value Proposition
- **Simple Integration**: Drop-in JavaScript library for rapid implementation
- **Scalable Architecture**: Built on serverless infrastructure for automatic scaling
- **Cost-Effective**: Pay-per-use model with efficient resource management
- **Developer-Friendly**: Comprehensive documentation and intuitive API design
- **Production-Ready**: Built-in error handling, monitoring, and security best practices

---

## 2. System Architecture

### Component Breakdown

#### 1. **API Service** (Node.js/Express)
- RESTful API for image generation requests
- Authentication and API key management
- Request validation and rate limiting
- Integration with Gemini AI API
- Database operations for tracking and metadata
- Image storage orchestration

#### 2. **Admin Dashboard** (Next.js/React)
- User authentication and session management
- Real-time usage statistics and analytics
- Image generation history and management
- API key creation and management
- User profile and settings
- Responsive design for mobile and desktop

#### 3. **JavaScript Library** (nanify.js)
- Client-side SDK for easy integration
- Promise-based API for async operations
- Built-in error handling and retries
- TypeScript support with type definitions
- Minimal dependencies for small bundle size

#### 4. **Database** (PostgreSQL)
- User accounts and authentication
- API key storage and validation
- Image generation metadata
- Usage tracking and analytics
- Session management

#### 5. **Storage** (Cloudflare R2)
- CDN-backed image storage
- Automatic URL generation
- Public access for generated images
- Cost-effective storage solution

### Technology Stack

#### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with `pg` driver
- **Authentication**: bcrypt for password hashing
- **API Integration**: Google Gemini AI API
- **Storage**: Cloudflare R2 (S3-compatible)

#### Frontend (Dashboard)
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **UI Components**: React Server/Client Components
- **State Management**: React hooks, Server Actions
- **Styling**: CSS Modules or Tailwind CSS
- **Authentication**: Session-based with secure cookies

#### JavaScript Library
- **Language**: TypeScript/JavaScript (ES6+)
- **Build Tool**: Rollup or esbuild
- **Package Manager**: yarn
- **Distribution**: npm registry

#### Infrastructure
- **Hosting**: Vercel (Frontend), Railway/Render (API)
- **Database**: Managed PostgreSQL (Supabase/Neon)
- **CDN/Storage**: Cloudflare R2
- **Monitoring**: Built-in logging + optional APM

### Data Flow Diagram (ASCII)

```
┌─────────────────┐
│  Web Client     │
│  (Browser)      │
└────────┬────────┘
         │
         │ 1. Include nanify.js
         │ 2. Call nanify.generate()
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  JavaScript Library (nanify.js)                         │
│  - Handles API calls                                    │
│  - Manages authentication                               │
│  - Returns image URLs                                   │
└────────┬────────────────────────────────────────────────┘
         │
         │ 3. POST /api/generate
         │    { prompt, style, size, apiKey }
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  API Service (Express/Node.js)                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Middleware Layer                                 │   │
│  │ - API Key Validation                            │   │
│  │ - Rate Limiting                                 │   │
│  │ - Request Validation                            │   │
│  └────────┬────────────────────────────────────────┘   │
│           │                                             │
│           ▼                                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Business Logic                                   │   │
│  │ - Process request parameters                    │   │
│  │ - Call Gemini API                               │   │
│  │ - Upload to R2 storage                          │   │
│  │ - Save metadata to database                     │   │
│  └────────┬────────────────────────────────────────┘   │
└───────────┼──────────────────────────────────────────────┘
            │
            ├──── 4. Generate Image ────►┌──────────────────┐
            │                             │  Gemini AI API   │
            │                             │  (Google)        │
            │◄──── 5. Return Image ───────└──────────────────┘
            │
            ├──── 6. Upload Image ───────►┌──────────────────┐
            │                             │  Cloudflare R2   │
            │◄──── 7. Get CDN URL ────────│  (Storage/CDN)   │
            │                             └──────────────────┘
            │
            └──── 8. Save Metadata ──────►┌──────────────────┐
                                          │  PostgreSQL      │
                                          │  Database        │
                                          └──────────────────┘
                 
                 9. Return { imageUrl, id, metadata }
                 
         ▼
┌─────────────────────────────────────────────────────────┐
│  Web Client                                             │
│  - Receives image URL                                   │
│  - Displays image: <img src="cdn.url/image.png">       │
└─────────────────────────────────────────────────────────┘


Admin Dashboard Flow:
┌─────────────────┐
│  Admin User     │
└────────┬────────┘
         │
         │ Login via Next.js Dashboard
         ▼
┌─────────────────────────────────────────────────────────┐
│  Next.js Dashboard (App Router)                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Server Components                                 │   │
│  │ - Fetch data directly from database              │   │
│  │ - Render static content                          │   │
│  └──────────┬───────────────────────────────────────┘   │
│             │                                            │
│  ┌──────────▼───────────────────────────────────────┐   │
│  │ Server Actions                                    │   │
│  │ - Handle form submissions                        │   │
│  │ - Perform mutations                              │   │
│  │ - Revalidate data                                │   │
│  └──────────┬───────────────────────────────────────┘   │
└─────────────┼────────────────────────────────────────────┘
              │
              │ Direct database queries
              ▼
┌─────────────────────────────────────────────────────────┐
│  PostgreSQL Database                                    │
│  - User sessions                                        │
│  - API keys                                             │
│  - Generation history                                   │
│  - Usage statistics                                     │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Development Plan

### Phase 1: Foundation & Database
- [ ] **Database Schema Design**
  - [ ] Create `users` table (id, email, password_hash, created_at)
  - [ ] Create `api_keys` table (id, user_id, key, name, created_at)
  - [ ] Create `generations` table (id, user_id, api_key_id, prompt, image_url, metadata, created_at)
  - [ ] Create `sessions` table for dashboard authentication
  - [ ] Set up indexes for performance
  
- [ ] **Database Setup**
  - [ ] Install PostgreSQL locally for development
  - [ ] Create database and tables
  - [ ] Write migration scripts
  - [ ] Set up connection pooling
  - [ ] Test database queries

- [ ] **Environment Configuration**
  - [ ] Create `.env.example` template
  - [ ] Set up environment variables structure
  - [ ] Configure database connection strings
  - [ ] Document all required variables

### Phase 2: Imaging API Service
- [ ] **Project Setup**
  - [ ] Initialize Node.js/TypeScript project
  - [ ] Install dependencies (express, pg, dotenv, etc.)
  - [ ] Configure TypeScript compiler
  - [ ] Set up basic Express server
  - [ ] Configure CORS for cross-origin requests

- [ ] **Core API Endpoints**
  - [ ] `POST /api/generate` - Generate image from prompt
    - [ ] Validate request parameters
    - [ ] Verify API key
    - [ ] Call Gemini AI API
    - [ ] Handle AI API errors
    - [ ] Upload image to R2
    - [ ] Save generation metadata
    - [ ] Return image URL and metadata
  
  - [ ] `GET /api/image/:id` - Get image metadata
  - [ ] `GET /api/usage` - Get usage statistics for API key

- [ ] **Authentication & Security**
  - [ ] API key validation middleware
  - [ ] Rate limiting implementation
  - [ ] Input sanitization
  - [ ] Error handling middleware
  - [ ] Request logging

- [ ] **Gemini AI Integration**
  - [ ] Set up Gemini API client
  - [ ] Implement image generation function
  - [ ] Handle API errors and retries
  - [ ] Test with various prompts

- [ ] **Cloudflare R2 Integration**
  - [ ] Set up R2 client (S3-compatible)
  - [ ] Implement image upload function
  - [ ] Generate public URLs
  - [ ] Handle upload errors
  - [ ] Test storage and retrieval

### Phase 3: Admin Dashboard
- [ ] **Project Setup**
  - [ ] Initialize Next.js project with TypeScript
  - [ ] Configure App Router
  - [ ] Set up database connection
  - [ ] Configure authentication

- [ ] **Authentication System**
  - [ ] User registration page
  - [ ] Login page with session management
  - [ ] Password hashing with bcrypt
  - [ ] Protected routes middleware
  - [ ] Logout functionality

- [ ] **Dashboard Pages**
  - [ ] Home/Overview page with stats
  - [ ] API Keys management page
    - [ ] Create new API key
    - [ ] View existing keys
    - [ ] Delete/revoke keys
  - [ ] Generation History page
    - [ ] List all generations
    - [ ] Filter by date/status
    - [ ] View generation details
    - [ ] Preview images
  - [ ] Settings/Profile page
    - [ ] Update email
    - [ ] Change password
    - [ ] Account preferences

- [ ] **Server Components & Actions**
  - [ ] Fetch data with Server Components
  - [ ] Implement Server Actions for mutations
  - [ ] Handle form submissions
  - [ ] Revalidate data after changes

- [ ] **UI/UX**
  - [ ] Responsive layout design
  - [ ] Navigation menu
  - [ ] Loading states
  - [ ] Error states
  - [ ] Success notifications

### Phase 4: Frontend Library
- [ ] **Library Setup**
  - [ ] Initialize TypeScript project
  - [ ] Configure build system (Rollup/esbuild)
  - [ ] Set up npm package structure
  - [ ] Create TypeScript type definitions

- [ ] **Core Functionality**
  - [ ] `nanify.init(apiKey)` - Initialize with API key
  - [ ] `nanify.generate(options)` - Generate image
    - [ ] Support for prompt, style, size parameters
    - [ ] Return Promise with image URL
    - [ ] Handle errors gracefully
  - [ ] `nanify.getImage(id)` - Fetch image metadata
  - [ ] `nanify.getUsage()` - Get usage statistics

- [ ] **Developer Experience**
  - [ ] JSDoc documentation
  - [ ] TypeScript type definitions
  - [ ] Error messages with helpful context
  - [ ] Browser and Node.js support

- [ ] **Build & Distribution**
  - [ ] Build ES modules and CommonJS versions
  - [ ] Minify production bundle
  - [ ] Generate source maps
  - [ ] Prepare for npm publishing

### Phase 5: Testing & Polish
- [ ] **Integration Tests**
  - [ ] API endpoint tests (all routes)
  - [ ] Database operations tests
  - [ ] Authentication flow tests
  - [ ] Image generation workflow tests
  - [ ] Error handling tests

- [ ] **Browser Tests**
  - [ ] Dashboard UI tests
  - [ ] Form submission tests
  - [ ] Navigation tests
  - [ ] Responsive design tests

- [ ] **Library Tests**
  - [ ] Test all public methods
  - [ ] Test error scenarios
  - [ ] Test TypeScript types

- [ ] **Performance Testing**
  - [ ] Load testing for API
  - [ ] Database query optimization
  - [ ] Image upload performance
  - [ ] Frontend bundle size check

- [ ] **Security Audit**
  - [ ] Check for SQL injection vulnerabilities
  - [ ] Verify API key security
  - [ ] Test rate limiting
  - [ ] Review error messages (no info leaks)
  - [ ] HTTPS enforcement check

### Phase 6: Documentation & Deployment
- [ ] **Documentation**
  - [ ] API documentation (endpoints, parameters, responses)
  - [ ] Library usage guide with examples
  - [ ] Dashboard user guide
  - [ ] Environment setup guide
  - [ ] Deployment instructions
  - [ ] Troubleshooting guide

- [ ] **Deployment Preparation**
  - [ ] Set up production database
  - [ ] Configure environment variables
  - [ ] Set up monitoring and logging
  - [ ] Configure backup strategy
  - [ ] Set up error tracking (optional)

- [ ] **Deploy Components**
  - [ ] Deploy API to Railway/Render
  - [ ] Deploy Dashboard to Vercel
  - [ ] Publish library to npm
  - [ ] Configure custom domains (if applicable)

- [ ] **Post-Deployment**
  - [ ] Verify all services are running
  - [ ] Test end-to-end workflow
  - [ ] Monitor initial usage
  - [ ] Set up alerts for errors/downtime

---

## 4. Coding Guidelines & Standards

### TypeScript & Node.js Guidelines

#### Use Strict TypeScript Mode
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

#### Prefer async/await Over Callbacks
```typescript
// ✅ Good
async function generateImage(prompt: string): Promise<ImageResult> {
  const result = await geminiApi.generate(prompt);
  return result;
}

// ❌ Avoid
function generateImage(prompt: string, callback: (err, result) => void) {
  geminiApi.generate(prompt, callback);
}
```

#### Use Meaningful Variable/Function Names
```typescript
// ✅ Good
async function createImageFromPrompt(userPrompt: string) { }
const generatedImageUrl = await uploadToStorage(imageBuffer);

// ❌ Avoid
async function createImg(p: string) { }
const url = await upload(buf);
```

#### Add JSDoc Comments for Complex Functions
```typescript
/**
 * Generates an AI image based on the provided prompt and uploads it to storage
 * @param prompt - The text description for image generation
 * @param options - Additional options for generation (style, size, etc.)
 * @returns Promise resolving to image URL and metadata
 * @throws {ApiError} If image generation or upload fails
 */
async function generateAndUploadImage(
  prompt: string,
  options: GenerationOptions
): Promise<ImageResult> {
  // Implementation
}
```

#### Handle Errors Explicitly
```typescript
// ✅ Good
async function processRequest(req: Request, res: Response) {
  try {
    const result = await generateImage(req.body.prompt);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Image generation failed:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate image',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// ❌ Avoid silent failures
async function processRequest(req: Request, res: Response) {
  const result = await generateImage(req.body.prompt);
  res.json(result);
}
```

#### Use Environment Variables for Configuration
```typescript
// ✅ Good
const config = {
  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME,
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  }
};

// ❌ Avoid hardcoding
const config = {
  database: {
    host: 'localhost',
    port: 5432,
  }
};
```

#### Log All Errors with Context
```typescript
// ✅ Good
try {
  await uploadImage(imageBuffer);
} catch (error) {
  console.error('Failed to upload image to R2:', {
    error: error instanceof Error ? error.message : error,
    imageSize: imageBuffer.length,
    timestamp: new Date().toISOString(),
  });
  throw error;
}
```

### Package Management

#### Use Yarn for All Package Operations
```bash
# ✅ Use yarn for package management
yarn add express
yarn add -D typescript
yarn install
yarn remove unused-package

# ❌ Avoid using npm (currently unstable on this workstation)
npm install express
npm install --save-dev typescript
```

**Note**: While yarn is the standard package manager for this project, `npx` can still be used for running executables:
```bash
# ✅ npx is still acceptable for running executables
npx create-next-app@latest
npx tsc --init
```

#### Common Yarn Commands
```bash
# Install all dependencies
yarn install

# Add a production dependency
yarn add package-name

# Add a development dependency
yarn add -D package-name

# Remove a package
yarn remove package-name

# Run scripts defined in package.json
yarn dev
yarn build
yarn test

# Update dependencies
yarn upgrade
yarn upgrade-interactive
```

#### Reason for Yarn
npm is currently experiencing stability issues on this workstation. Using yarn ensures consistent and reliable package management across development workflows.

### Code Organization

#### Group Related Functionality into Modules
```
src/
  ├── api/
  │   ├── routes/
  │   │   ├── generate.ts
  │   │   ├── images.ts
  │   │   └── usage.ts
  │   └── middleware/
  │       ├── auth.ts
  │       └── validation.ts
  ├── services/
  │   ├── gemini.ts
  │   ├── storage.ts
  │   └── database.ts
  └── utils/
      ├── logger.ts
      └── errors.ts
```

#### Keep Functions Focused and Single-Purpose
```typescript
// ✅ Good - Single responsibility
async function validateApiKey(key: string): Promise<boolean> {
  const result = await db.query('SELECT * FROM api_keys WHERE key = $1', [key]);
  return result.rows.length > 0;
}

async function generateImage(prompt: string): Promise<Buffer> {
  return await geminiApi.generate(prompt);
}

// ❌ Avoid - Too many responsibilities
async function validateAndGenerate(key: string, prompt: string) {
  // Validates key
  // Generates image
  // Uploads to storage
  // Saves to database
  // Too much in one function
}
```

#### Use Consistent File Naming (kebab-case)
```
✅ Good:
  - api-routes.ts
  - image-generator.ts
  - database-connection.ts

❌ Avoid:
  - ApiRoutes.ts
  - imageGenerator.ts
  - database_connection.ts
```

#### Index Exports for Clean Imports
```typescript
// services/index.ts
export { generateImage } from './gemini';
export { uploadToStorage } from './storage';
export { saveGeneration } from './database';

// Usage in other files
import { generateImage, uploadToStorage, saveGeneration } from './services';
```

### Database Guidelines

#### Use Parameterized Queries (Prevent SQL Injection)
```typescript
// ✅ Good
const result = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);

// ❌ Avoid - SQL injection risk
const result = await db.query(
  `SELECT * FROM users WHERE email = '${email}'`
);
```

#### Use Connection Pooling
```typescript
// ✅ Good
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  max: 20,
  idleTimeoutMillis: 30000,
});

export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}
```

#### Handle Async DB Operations with Proper Error Handling
```typescript
async function getUserById(id: number): Promise<User | null> {
  try {
    const result = await db.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database query failed:', error);
    throw new DatabaseError('Failed to fetch user');
  }
}
```

#### Create Indexes for Frequently Queried Fields
```sql
-- Create indexes for common queries
CREATE INDEX idx_api_keys_key ON api_keys(key);
CREATE INDEX idx_generations_user_id ON generations(user_id);
CREATE INDEX idx_generations_created_at ON generations(created_at DESC);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
```

### API Design

#### RESTful Conventions
```typescript
// ✅ Good RESTful design
POST   /api/generate          // Create new image generation
GET    /api/images/:id        // Get specific image metadata
GET    /api/images            // List all images (with pagination)
DELETE /api/images/:id        // Delete an image
GET    /api/usage             // Get usage statistics
```

#### Consistent Error Response Format
```typescript
// Error response structure
interface ApiError {
  success: false;
  error: {
    message: string;
    code: string;
    details?: any;
  };
}

// Success response structure
interface ApiSuccess<T> {
  success: true;
  data: T;
}

// Example implementation
app.post('/api/generate', async (req, res) => {
  try {
    const result = await generateImage(req.body.prompt);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: 'Image generation failed',
        code: 'GENERATION_ERROR',
        details: error instanceof Error ? error.message : undefined,
      },
    });
  }
});
```

#### Proper HTTP Status Codes
```typescript
200 // OK - Successful GET request
201 // Created - Successful POST creating a resource
400 // Bad Request - Invalid input
401 // Unauthorized - Invalid or missing API key
403 // Forbidden - Valid auth but insufficient permissions
404 // Not Found - Resource doesn't exist
429 // Too Many Requests - Rate limit exceeded
500 // Internal Server Error - Server error
503 // Service Unavailable - Temporary server issue
```

#### CORS Configuration for Cross-Origin Requests
```typescript
import cors from 'cors';

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));
```

#### Input Validation on All Endpoints
```typescript
import { z } from 'zod';

const GenerateSchema = z.object({
  prompt: z.string().min(1).max(1000),
  style: z.enum(['realistic', 'artistic', 'cartoon']).optional(),
  size: z.enum(['256x256', '512x512', '1024x1024']).optional(),
});

app.post('/api/generate', async (req, res) => {
  try {
    const validated = GenerateSchema.parse(req.body);
    // Process validated data
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: 'Invalid request parameters',
        code: 'VALIDATION_ERROR',
        details: error,
      },
    });
  }
});
```

### Frontend (Next.js/React)

#### Use TypeScript for Type Safety
```typescript
// ✅ Good
interface User {
  id: number;
  email: string;
  createdAt: Date;
}

async function getUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  return response.json();
}
```

#### Server Components by Default
```typescript
// app/dashboard/page.tsx
// ✅ Server Component (default in App Router)
export default async function DashboardPage() {
  const stats = await getUsageStats(); // Direct database query
  
  return (
    <div>
      <h1>Dashboard</h1>
      <Stats data={stats} />
    </div>
  );
}
```

#### Client Components Only When Needed
```typescript
// components/interactive-button.tsx
'use client'; // Only add when you need client-side interactivity

import { useState } from 'react';

export function InteractiveButton() {
  const [count, setCount] = useState(0);
  
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
```

#### Server Actions for Data Mutations
```typescript
// app/actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function createApiKey(formData: FormData) {
  const name = formData.get('name') as string;
  
  // Insert into database
  const key = await db.createApiKey(name);
  
  // Revalidate to show new data
  revalidatePath('/dashboard/api-keys');
  
  return { success: true, key };
}

// Usage in component
'use client';

export function CreateKeyForm() {
  return (
    <form action={createApiKey}>
      <input name="name" />
      <button type="submit">Create</button>
    </form>
  );
}
```

#### Consistent Component Structure
```typescript
// ✅ Good component structure
import type { ReactNode } from 'react';

interface ComponentProps {
  title: string;
  children: ReactNode;
  onAction?: () => void;
}

export function Component({ title, children, onAction }: ComponentProps) {
  return (
    <div>
      <h2>{title}</h2>
      {children}
      {onAction && <button onClick={onAction}>Action</button>}
    </div>
  );
}
```

#### Responsive Design (Mobile-First)
```css
/* ✅ Good - Mobile first */
.container {
  padding: 1rem;
  width: 100%;
}

@media (min-width: 768px) {
  .container {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

### Testing Philosophy

#### Integration Tests Over Unit Tests
```typescript
// ✅ Focus on integration tests
describe('Image Generation API', () => {
  it('should generate image end-to-end', async () => {
    const response = await fetch('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': testApiKey,
      },
      body: JSON.stringify({ prompt: 'A sunset over mountains' }),
    });
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.imageUrl).toMatch(/^https?:\/\//);
  });
});
```

#### Test Real User Workflows
```typescript
// ✅ Test complete user flows
describe('User Registration Flow', () => {
  it('should allow user to register, login, and create API key', async () => {
    // 1. Register
    const registerResponse = await fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com', password: 'secure123' }),
    });
    expect(registerResponse.status).toBe(201);
    
    // 2. Login
    const loginResponse = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com', password: 'secure123' }),
    });
    const { sessionToken } = await loginResponse.json();
    
    // 3. Create API key
    const keyResponse = await fetch('/api/keys', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${sessionToken}` },
      body: JSON.stringify({ name: 'My API Key' }),
    });
    expect(keyResponse.status).toBe(201);
  });
});
```

#### Browser Testing for UI Components
```typescript
// Use Puppeteer or Playwright for browser tests
import puppeteer from 'puppeteer';

describe('Dashboard UI', () => {
  it('should display user stats after login', async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    await page.goto('http://localhost:3000/login');
    await page.type('#email', 'test@example.com');
    await page.type('#password', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForNavigation();
    const statsText = await page.$eval('.stats', el => el.textContent);
    expect(statsText).toContain('Total Generations');
    
    await browser.close();
  });
});
```

#### Store Reusable Test Scripts in `/tests` Folder
```
tests/
  ├── integration/
  │   ├── api.test.ts
  │   ├── auth.test.ts
  │   └── generation.test.ts
  ├── browser/
  │   ├── dashboard.test.ts
  │   └── registration.test.ts
  ├── helpers/
  │   ├── setup.ts
  │   └── teardown.ts
  └── fixtures/
      └── test-data.ts
```

#### Test Both Happy Paths and Error Scenarios
```typescript
describe('API Key Validation', () => {
  it('should accept valid API key', async () => {
    const response = await fetch('/api/generate', {
      headers: { 'X-API-Key': validKey },
      body: JSON.stringify({ prompt: 'test' }),
    });
    expect(response.status).toBe(200);
  });
  
  it('should reject invalid API key', async () => {
    const response = await fetch('/api/generate', {
      headers: { 'X-API-Key': 'invalid-key' },
      body: JSON.stringify({ prompt: 'test' }),
    });
    expect(response.status).toBe(401);
  });
  
  it('should reject missing API key', async () => {
    const response = await fetch('/api/generate', {
      body: JSON.stringify({ prompt: 'test' }),
    });
    expect(response.status).toBe(401);
  });
});
```

### Security Best Practices

#### Never Commit Secrets/API Keys
```bash
# .gitignore
.env
.env.local
.env.*.local
*.key
secrets/
```

#### Use Environment Variables
```typescript
// ✅ Good
const apiKey = process.env.GEMINI_API_KEY;

// ❌ Never do this
const apiKey = 'AIza...your-actual-key-here';
```

#### Validate All User Inputs
```typescript
function sanitizePrompt(prompt: string): string {
  // Remove potentially harmful characters
  return prompt
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .trim()
    .slice(0, 1000); // Limit length
}
```

#### Use HTTPS in Production
```typescript
// Force HTTPS in production
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

#### Implement Rate Limiting
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.',
});

app.use('/api/', limiter);
```

#### Hash Passwords with bcrypt
```typescript
import bcrypt from 'bcrypt';

// Hash password before storing
async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Verify password during login
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}
```

### Git Workflow

#### Clear, Descriptive Commit Messages
```bash
# ✅ Good
git commit -m "feat: Add API key validation middleware"
git commit -m "fix: Resolve image upload timeout issue"
git commit -m "docs: Update API documentation with new endpoints"

# ❌ Avoid
git commit -m "updates"
git commit -m "fixed stuff"
git commit -m "wip"
```

#### Small, Focused Commits When Possible
```bash
# ✅ Good - Each commit does one thing
git commit -m "feat: Add database schema for users table"
git commit -m "feat: Implement user registration endpoint"
git commit -m "feat: Add password hashing with bcrypt"

# ❌ Avoid - Too much in one commit
git commit -m "Add entire authentication system"
```

#### Keep Main Branch Stable
```bash
# Work on feature branches
git checkout -b feature/api-key-management
# ... make changes ...
git commit -m "feat: Add API key CRUD operations"

# Merge only when tested and working
git checkout main
git merge feature/api-key-management
```

---

## 5. Environment Setup

### Required Environment Variables

Create a `.env` file in the root of your API project with the following variables:

#### Database Configuration
```bash
# PostgreSQL Connection
DB_HOST=localhost                    # Database host
DB_PORT=5432                         # Database port
DB_NAME=nanify_db                    # Database name
DB_USER=postgres                     # Database user
DB_PASSWORD=your_password_here       # Database password
DATABASE_URL=postgresql://postgres:your_password_here@localhost:5432/nanify_db
```

#### API Keys and Services
```bash
# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# Cloudflare R2 Storage (S3-compatible)
R2_ACCOUNT_ID=your_r2_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=nanify-images
R2_PUBLIC_URL=https://your-r2-domain.com
```

#### Application Configuration
```bash
# API Server
PORT=3000
NODE_ENV=development                 # development | production
API_BASE_URL=http://localhost:3000

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3001,http://localhost:3000

# Security
SESSION_SECRET=your_session_secret_here_min_32_chars
JWT_SECRET=your_jwt_secret_here      # If using JWT
BCRYPT_ROUNDS=10
```

#### Rate Limiting
```bash
RATE_LIMIT_WINDOW_MS=900000          # 15 minutes in milliseconds
RATE_LIMIT_MAX_REQUESTS=100          # Max requests per window
```

#### Optional Services
```bash
# Stripe (for future payment integration)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Monitoring/Logging (optional)
SENTRY_DSN=your_sentry_dsn_here
LOG_LEVEL=info                       # debug | info | warn | error
```

### Dashboard (Next.js) Environment Variables

Create a `.env.local` file in your Next.js dashboard project:

```bash
# Database (same as API)
DATABASE_URL=postgresql://postgres:your_password_here@localhost:5432/nanify_db

# API Connection
NEXT_PUBLIC_API_URL=http://localhost:3000

# Authentication
NEXTAUTH_SECRET=your_nextauth_secret_here_min_32_chars
NEXTAUTH_URL=http://localhost:3001
```

### Example `.env.example` Template

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nanify_db
DB_USER=postgres
DB_PASSWORD=
DATABASE_URL=postgresql://postgres:password@localhost:5432/nanify_db

# Gemini AI
GEMINI_API_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=nanify-images
R2_PUBLIC_URL=

# Application
PORT=3000
NODE_ENV=development
API_BASE_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3001

# Security
SESSION_SECRET=
BCRYPT_ROUNDS=10

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 6. Testing Strategy

### Integration Testing Approach

#### Philosophy
- Focus on testing complete workflows rather than isolated units
- Test from the user's perspective
- Ensure all components work together correctly
- Validate data flow from request to response

#### Test Structure
```
tests/
  ├── integration/
  │   ├── api/
  │   │   ├── generate.test.ts          # Image generation flow
  │   │   ├── api-keys.test.ts          # API key management
  │   │   └── usage.test.ts             # Usage tracking
  │   ├── auth/
  │   │   ├── registration.test.ts      # User registration
  │   │   ├── login.test.ts             # User login
  │   │   └── session.test.ts           # Session management
  │   └── database/
  │       ├── queries.test.ts           # Database operations
  │       └── migrations.test.ts        # Schema migrations
  ├── browser/
  │   ├── dashboard.test.ts             # Dashboard UI flows
  │   ├── api-key-creation.test.ts      # Create API key UI
  │   └── generation-history.test.ts    # View history UI
  ├── helpers/
  │   ├── setup.ts                      # Test environment setup
  │   ├── teardown.ts                   # Cleanup after tests
  │   ├── db-helpers.ts                 # Database test utilities
  │   └── api-helpers.ts                # API test utilities
  └── fixtures/
      ├── users.ts                      # Test user data
      └── generations.ts                # Test generation data
```

#### Key Integration Tests

1. **Complete Image Generation Flow**
   - Validate API key
   - Process generation request
   - Call Gemini API
   - Upload to R2 storage
   - Save to database
   - Return image URL

2. **User Authentication Flow**
   - Register new user
   - Hash password correctly
   - Login with credentials
   - Create session
   - Access protected routes

3. **API Key Lifecycle**
   - Create API key
   - Validate API key
   - Use API key for generation
   - Revoke API key
   - Verify revoked key fails

### Browser Testing Guidelines

#### Tools
- **Puppeteer** or **Playwright** for automated browser testing
- Test in real browser environment
- Capture screenshots on failure for debugging

#### What to Test
1. **User Flows**
   - Complete registration to first generation
   - Login and navigate to different pages
   - Create and manage API keys
   - View generation history

2. **UI Interactions**
   - Form submissions
   - Button clicks
   - Navigation
   - Loading states
   - Error messages

3. **Responsive Design**
   - Test on multiple viewport sizes
   - Mobile navigation
   - Touch interactions

#### Example Browser Test
```typescript
import puppeteer from 'puppeteer';

describe('Dashboard Generation History', () => {
  let browser: puppeteer.Browser;
  let page: puppeteer.Page;
  
  beforeAll(async () => {
    browser = await puppeteer.launch();
    page = await browser.newPage();
  });
  
  afterAll(async () => {
    await browser.close();
  });
  
  it('should display generation history after login', async () => {
    // Login
    await page.goto('http://localhost:3001/login');
    await page.type('#email', 'test@example.com');
    await page.type('#password', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForNavigation();
    
    // Navigate to history
    await page.goto('http://localhost:3001/dashboard/history');
    
    // Verify history items are displayed
    const historyItems = await page.$$('.generation-item');
    expect(historyItems.length).toBeGreaterThan(0);
    
    // Take screenshot for visual verification
    await page.screenshot({ path: 'test-results/history-page.png' });
  });
});
```

### Test Folder Structure

```
tests/
  ├── integration/              # Integration tests
  │   ├── api/                  # API endpoint tests
  │   ├── auth/                 # Authentication tests
  │   └── database/             # Database tests
  ├── browser/                  # Browser automation tests
  │   ├── dashboard/            # Dashboard UI tests
  │   └── flows/                # Complete user flows
  ├── unit/                     # Unit tests (minimal)
  │   ├── utils/                # Utility function tests
  │   └── validators/           # Input validation tests
  ├── helpers/                  # Test utilities
  │   ├── setup.ts              # Setup test environment
  │   ├── teardown.ts           # Clean up after tests
  │   ├── db-helpers.ts         # Database test helpers
  │   ├── api-helpers.ts        # API test helpers
  │   └── browser-helpers.ts    # Browser test helpers
  ├── fixtures/                 # Test data
  │   ├── users.json            # Sample users
  │   ├── generations.json      # Sample generations
  │   └── api-keys.json         # Sample API keys
  └── scripts/                  # Test scripts
      ├── run-all-tests.sh      # Run complete test suite
      ├── run-integration.sh    # Run integration tests only
      └── run-browser.sh        # Run browser tests only
```

### Running Tests

```bash
# Run all tests
yarn test

# Run integration tests only
yarn test:integration

# Run browser tests only
yarn test:browser

# Run with coverage
yarn test:coverage

# Run in watch mode during development
yarn test:watch
```

---

## 7. Deployment Notes

### Database Migration Process

#### Local Development
1. **Create Migration Files**
   ```sql
   -- migrations/001_initial_schema.sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     email VARCHAR(255) UNIQUE NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   
   -- Add more tables...
   ```

2. **Run Migrations**
   ```bash
   # Using a migration tool or manual execution
   psql -U postgres -d nanify_db -f migrations/001_initial_schema.sql
   ```

#### Production Database Setup
1. **Use Managed PostgreSQL Service**
   - Supabase (includes auth, real-time features)
   - Neon (serverless, auto-scaling)
   - Railway (simple deployment)
   - AWS RDS (enterprise-grade)

2. **Migration Strategy**
   ```bash
   # Set production DATABASE_URL
   export DATABASE_URL="postgresql://user:pass@host:5432/db"
   
   # Run migrations in order
   for file in migrations/*.sql; do
     psql $DATABASE_URL -f "$file"
   done
   ```

3. **Backup Before Migration**
   ```bash
   # Create backup
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
   ```

### Environment Configuration

#### API Service (Railway/Render)

1. **Set Environment Variables**
   - Add all required variables from `.env.example`
   - Use platform's secret management
   - Never commit secrets to repository

2. **Build Configuration**
   ```json
   // package.json
   {
     "scripts": {
       "start": "node dist/server.js",
       "build": "tsc",
       "dev": "nodemon src/server.ts"
     }
   }
   ```
   
   ```bash
   # Build and start commands
   yarn build
   yarn start
   yarn dev
   ```

3. **Health Check Endpoint**
   ```typescript
   app.get('/health', (req, res) => {
     res.json({ 
       status: 'ok',
       timestamp: new Date().toISOString(),
       version: process.env.npm_package_version,
     });
   });
   ```

#### Dashboard (Vercel)

1. **Environment Variables in Vercel**
   - Go to Project Settings → Environment Variables
   - Add all `NEXT_PUBLIC_*` variables
   - Add `DATABASE_URL` and `NEXTAUTH_SECRET`

2. **Build Settings**
   ```json
   // vercel.json
   {
     "buildCommand": "yarn build",
     "devCommand": "yarn dev",
     "installCommand": "yarn install"
   }
   ```

3. **Domain Configuration**
   - Add custom domain in Vercel settings
   - Configure DNS records
   - Enable automatic HTTPS

### Monitoring and Logging

#### Application Logging
```typescript
// utils/logger.ts
export const logger = {
  info: (message: string, meta?: any) => {
    console.log(JSON.stringify({ 
      level: 'info', 
      message, 
      meta, 
      timestamp: new Date().toISOString() 
    }));
  },
  error: (message: string, error?: Error, meta?: any) => {
    console.error(JSON.stringify({ 
      level: 'error', 
      message, 
      error: error?.message,
      stack: error?.stack,
      meta, 
      timestamp: new Date().toISOString() 
    }));
  },
};

// Usage
logger.info('Image generated', { imageId: '123', userId: '456' });
logger.error('Generation failed', error, { prompt: 'test' });
```

#### Error Tracking
```typescript
// Optional: Integrate with Sentry or similar
import * as Sentry from '@sentry/node';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
  });
}

// Capture errors
app.use((err, req, res, next) => {
  Sentry.captureException(err);
  logger.error('Unhandled error', err);
  res.status(500).json({ error: 'Internal server error' });
});
```

#### Monitoring Checklist
- [ ] Set up application logging
- [ ] Configure error tracking (Sentry/similar)
- [ ] Monitor API response times
- [ ] Track database query performance
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)
- [ ] Configure alerts for errors/downtime
- [ ] Monitor R2 storage usage
- [ ] Track Gemini API usage and costs

### Deployment Checklist

#### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] Backup strategy in place
- [ ] Monitoring configured
- [ ] Documentation updated

#### API Deployment
- [ ] Deploy to Railway/Render
- [ ] Run database migrations
- [ ] Verify health check endpoint
- [ ] Test API endpoints
- [ ] Configure custom domain (if needed)
- [ ] Enable HTTPS

#### Dashboard Deployment
- [ ] Deploy to Vercel
- [ ] Configure environment variables
- [ ] Test authentication flow
- [ ] Verify API connection
- [ ] Test all pages and features
- [ ] Configure custom domain

#### Post-Deployment
- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Verify all integrations working
- [ ] Test end-to-end user flows
- [ ] Document any issues
- [ ] Update status page (if applicable)

### Rollback Strategy
```bash
# If deployment fails, rollback to previous version

# Railway/Render: Use platform's rollback feature
# Or redeploy previous git commit

# Vercel: Use deployment history to rollback
# Or redeploy previous git commit

# Database: Restore from backup if schema changed
psql $DATABASE_URL < backup_20250101_120000.sql
```

---

## Additional Resources

### Documentation Links
- **Gemini AI API**: https://ai.google.dev/
- **Cloudflare R2**: https://developers.cloudflare.com/r2/
- **Next.js**: https://nextjs.org/docs
- **PostgreSQL**: https://www.postgresql.org/docs/
- **Express.js**: https://expressjs.com/

### Useful Tools
- **Database GUI**: pgAdmin, TablePlus, DataGrip
- **API Testing**: Postman, Insomnia, Thunder Client
- **Monitoring**: Sentry, LogRocket, Datadog
- **Performance**: Lighthouse, WebPageTest

---

**Document Version**: 1.0  
**Last Updated**: 2025-10-03  
**Maintained By**: Development Team