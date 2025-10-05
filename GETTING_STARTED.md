# Getting Started with Nanify Imaging

This guide will help you get the Nanify Imaging service up and running on your local machine.

## System Requirements

- **Node.js**: Version 18 or higher
- **Package Manager**: Yarn (v1.22 or higher)
- **Database**: PostgreSQL 14 or higher
- **Operating System**: macOS, Linux, or Windows with WSL2

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/nanify-imaging.git
cd nanify-imaging
```

### 2. Install Dependencies

This project uses Yarn workspaces to manage multiple packages. Install all dependencies with:

```bash
yarn install
```

This will install dependencies for:
- Root workspace
- API service
- Dashboard
- JavaScript library

### 3. Set Up PostgreSQL Database

#### Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download and install from [PostgreSQL official site](https://www.postgresql.org/download/windows/)

#### Create Database
Note: if using a hosted postgres in the cloud such as Supabase or Neon, you should create the database in their gui or using the CLI for that cloud provider. As long as it has username/password authentication and is accessible over the internet thru a connection string, it will work


```bash
# Access PostgreSQL
psql postgres

# Create database
CREATE DATABASE nanify_imaging;

# Create user (optional, or use default postgres user)
CREATE USER nanify_user WITH PASSWORD 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE nanify_imaging TO nanify_user;

# Exit
\q
```

### 4. Environment Configuration

#### API Service Configuration

Create [`api/.env`](api/.env:1) file:

```bash
cd api
cp .env.example .env
```

Edit [`api/.env`](api/.env:1) and configure:

```bash
# Database
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/nanify_imaging

# Gemini AI API Key (get from https://ai.google.dev/)
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS - Allow dashboard to connect
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

#### Dashboard Configuration

Create [`dashboard/.env`](dashboard/.env:1) file:

```bash
cd ../dashboard
cp .env.example .env
```

Edit [`dashboard/.env`](dashboard/.env:1) and configure:

```bash
# Database (same as API)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/nanify_imaging

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_key_here

# Stripe (optional for testing)
STRIPE_SECRET_KEY=sk_test_your_stripe_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# API Connection
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

#### Test Environment Configuration

Create [`tests/.env`](tests/.env:1) file:

```bash
cd ../tests
cp .env.example .env
```

Edit [`tests/.env`](tests/.env:1):

```bash
# Database, can be any postgres db connection string, including supabase
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/nanify_imaging_test

# Gemini AI (same as production)
GEMINI_API_KEY=your_gemini_api_key_here

# Test API
API_URL=http://localhost:3001
```

### 5. Database Setup

Run database migrations to create all required tables:

```bash
# From project root
yarn migrate
```

Or manually:

```bash
yarn ts-node database/migrate.ts
```

This creates:
- `users` table - User accounts
- `sites` table - Website configurations
- `api_keys` table - API authentication keys
- `images` table - Generated image records
- `credits_ledger` table - Credit transaction history
- `subscription_plans` table - Available subscription plans
- `subscriptions` table - User subscriptions

### 6. Set Up Test Database (Optional)

If you want to run tests:

```bash
# Create test database
psql postgres -c "CREATE DATABASE nanify_imaging_test;"

# Run test setup
yarn setup-test
```

## Starting the Services

### Option 1: Start All Services Together

```bash
# From project root
yarn dev
```

This starts both the API and Dashboard concurrently.

### Option 2: Start Services Separately

**Terminal 1 - API Service:**
```bash
yarn dev:api
```

API will be available at: http://localhost:3001

**Terminal 2 - Dashboard:**
```bash
yarn dev:dashboard
```

Dashboard will be available at: http://localhost:3000

### Verify Services Are Running

**Check API Health:**
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-03T20:00:00.000Z"
}
```

**Open Dashboard:**
Navigate to http://localhost:3000 in your browser.

## Creating Your First Site

### 1. Sign Up for an Account

1. Navigate to http://localhost:3000/signup
2. Enter your email and password
3. Click "Sign Up"

### 2. Create a Site

1. After logging in, go to "Sites" in the navigation
2. Click "Create New Site"
3. Fill in the form:
   - **Site Name**: e.g., "My Blog"
   - **Domain**: e.g., "myblog.com"
   - **Namespace**: e.g., "blog" (used in image URLs)
4. Click "Create Site"

### 3. Get Your API Key

After creating a site:
1. You'll be redirected to the site details page
2. Your API key will be displayed
3. **Copy and save this key** - you'll need it for generating images

### 4. Buy Credits (Optional for Testing)

The system includes a credit-based pricing model:
1. Go to "Credits" in the navigation
2. Select a package (e.g., 100 credits for $10)
3. Complete Stripe checkout (test mode if configured)

Alternatively, you can manually add credits to test:

```sql
-- Connect to database
psql nanify_imaging

-- Add credits to user (replace user_id)
INSERT INTO credits_ledger (user_id, site_id, amount, transaction_type, description)
VALUES (1, 1, 1000, 'purchase', 'Manual test credits');
```

## Using Declarative Image Tags

### Basic HTML Usage

Create a test HTML file:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nanify JS Library - Example</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    h1 {
      color: #333;
      border-bottom: 3px solid #007bff;
      padding-bottom: 10px;
    }
    h2 {
      color: #555;
      margin-top: 40px;
      padding: 10px;
      background-color: #e9ecef;
      border-left: 4px solid #007bff;
    }
    .image-container {
      margin: 20px 0;
      padding: 15px;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .image-container h3 {
      margin-top: 0;
      color: #666;
      font-size: 16px;
    }
    .image-container img {
      display: block;
      margin: 10px 0;
      border: 1px solid #ddd;
      border-radius: 4px;
      max-width: 100%;
      height: auto;
    }
    .code {
      background-color: #f8f9fa;
      padding: 10px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
      font-size: 13px;
      overflow-x: auto;
      margin: 10px 0;
    }
    .note {
      background-color: #fff3cd;
      border: 1px solid #ffc107;
      padding: 10px;
      border-radius: 4px;
      margin: 20px 0;
    }
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <h1>🎨 Nanify JS Library - Example Page</h1>
  
  <div class="note">
    <strong>⚠️ Important:</strong> This example page demonstrates the Nanify library.
    Images will be loaded from the API specified in the script tag's <code>data-api-url</code> attribute.
    The <code>data-site-id</code> attribute sets the site ID globally for all images.
    Make sure the API server is running before testing.
  </div>

  <h2>📝 What to Expect</h2>
  <p>
    When this page loads, the Nanify library will:
  </p>
  <ol>
    <li>Read the global <code>site_id</code> from the script tag's <code>data-site-id</code> attribute</li>
    <li>Find all <code>&lt;img&gt;</code> tags with <code>mimetype="image/text-prompt"</code></li>
    <li>Extract the prompt from either the <code>prompt</code> attribute or <code>alt</code> text</li>
    <li>Build API URLs with proper query parameters (using the global site ID)</li>
    <li>Set the image source to trigger AI image generation</li>
    <li>Show grey placeholders for images without valid prompts</li>
  </ol>

  <div class="note" style="background-color: #d4edda; border-color: #c3e6cb;">
    <strong>✨ New Feature:</strong> You no longer need to add <code>site_id</code> to each image tag!
    Set it once in the script tag using <code>data-site-id="your-site-id"</code> and all images will use it automatically.
  </div>

  <h2>✅ Example 1: Basic Image with Prompt (No site_id needed!)</h2>
  <div class="image-container">
    <h3>A standard image with just a prompt - site_id comes from the script tag</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
  prompt="a cute orange cat playing with a ball of yarn"
  alt="Cute cat with yarn"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
      prompt="a cute orange cat playing with a ball of yarn"
      alt="Cute cat with yarn"
    />
  </div>

  <h2>✅ Example 2: Using Alt Text as Prompt Fallback</h2>
  <div class="image-container">
    <h3>No prompt attribute - will use alt text instead, still no site_id needed</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
  alt="a beautiful sunset over mountains with purple and orange sky"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
      alt="a beautiful sunset over mountains with purple and orange sky"
    />
  </div>

  <h2>❌ Example 3: Missing Prompt and Alt (Grey Placeholder)</h2>
  <div class="image-container">
    <h3>Neither prompt nor alt provided - will show grey placeholder</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
    />
    <p style="color: #888; font-style: italic;">
      ↑ This should display as a grey placeholder since no prompt was provided
    </p>
  </div>

  <h2>📁 Example 4: Using Namespace for Organization</h2>
  <div class="image-container">
    <h3>Images can be organized with namespaces</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
  prompt="modern minimalist office workspace with plants"
  namespace="homepage/hero"
  alt="Office workspace"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
      prompt="modern minimalist office workspace with plants"
      namespace="homepage/hero"
      alt="Office workspace"
    />
  </div>

  <h2>🔄 Example 5: Disabling Cache</h2>
  <div class="image-container">
    <h3>Dynamic content with caching disabled</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
  prompt="abstract colorful geometric pattern"
  caching="false"
  alt="Abstract pattern"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
      prompt="abstract colorful geometric pattern"
      caching="false"
      alt="Abstract pattern"
    />
    <p style="color: #888; font-style: italic;">
      ↑ This image has caching disabled (caching="false")
    </p>
  </div>

  <h2>🖼️ Example 6: Gallery with Different Sizes</h2>
  <div class="gallery">
    <div class="image-container">
      <h3>Small Square (200x200)</h3>
      <img
        mimetype="image/text-prompt"
        prompt="a red apple on a white background"
        alt="Red apple"
      />
    </div>
    
    <div class="image-container">
      <h3>Medium Rectangle (300x200)</h3>
      <img
        mimetype="image/text-prompt"
        prompt="a blue butterfly on a flower"
        alt="Blue butterfly"
      />
    </div>
    
    <div class="image-container">
      <h3>Wide Banner (400x150)</h3>
      <img
        mimetype="image/text-prompt"
        prompt="panoramic view of a beach with palm trees"
        alt="Beach panorama"
      />
    </div>
  </div>

  <h2>🔧 Example 7: Advanced Usage with All Attributes</h2>
  <div class="image-container">
    <h3>Using all available attributes together</h3>
    <div class="code">
&lt;img
  mimetype="image/text-prompt"
  prompt="futuristic cityscape at night with neon lights"
  namespace="gallery/scifi"
  caching="true"
  alt="Futuristic city"
/&gt;
    </div>
    <img
      mimetype="image/text-prompt"
      prompt="futuristic cityscape at night with neon lights"
      namespace="gallery/scifi"
      caching="true"
      alt="Futuristic city"
    />
  </div>

  <h2>🎯 Example 8: Shorter Syntax with type="prompt"</h2>
  <div class="image-container">
    <h3>You can also use the shorter type="prompt" syntax instead of mimetype="image/text-prompt"</h3>
    <div class="code">
&lt;img
  type="prompt"
  prompt="a cozy coffee shop with warm lighting and plants"
  alt="Cozy coffee shop"
/&gt;
    </div>
    <img
      type="prompt"
      prompt="a cozy coffee shop with warm lighting and plants"
      alt="Cozy coffee shop"
    />
    <p style="color: #888; font-style: italic;">
      ↑ Both type="prompt" and mimetype="image/text-prompt" work identically
    </p>
  </div>

  <h2>🔀 Example 9: Override Global site_id (if needed)</h2>
  <div class="image-container">
    <h3>You can still override the global site_id per image if needed</h3>
    <div class="code">
&lt;img
  type="prompt"
  prompt="a vintage typewriter on a wooden desk"
  site_id="different-site-id"
  alt="Vintage typewriter"
/&gt;
    </div>
    <img
      type="prompt"
      prompt="a vintage typewriter on a wooden desk"
      site_id="different-site-id"
      alt="Vintage typewriter"
    />
    <p style="color: #888; font-style: italic;">
      ↑ This image uses a different site_id that overrides the global one
    </p>
  </div>

  <h2>📋 Testing Checklist</h2>
  <div class="note">
    <p><strong>After the page loads, verify:</strong></p>
    <ul>
      <li>✓ Images 1, 2, 4-7 should show API-generated images (or loading state)</li>
      <li>✓ Image 3 should show a grey placeholder (no prompt provided)</li>
      <li>✓ Image 8 uses the shorter type="prompt" syntax and works identically</li>
      <li>✓ Image 9 should use a different site_id (check network request)</li>
      <li>✓ Check browser console for Nanify debug messages about global site_id</li>
      <li>✓ Inspect Network tab to see API requests being made with the correct site_id</li>
      <li>✓ Verify URL parameters are correctly formatted</li>
      <li>✓ The <code>mimetype</code> or <code>type</code> attribute should be removed after processing</li>
      <li>✓ No <code>site_id</code> attribute needed on most images!</li>
    </ul>
  </div>

  <!-- Load the Nanify library with global site_id configuration -->
  <!-- For local testing, use the built version from dist/ -->
  <script src="dist/nanify.js" data-api-url="http://localhost:3001" data-site-id="hamsters-dot-com"></script>
  
  <!-- Alternative: Use the minified version -->
  <!-- <script src="dist/nanify.min.js" data-api-url="http://localhost:3001"></script> -->
  
  <!-- For module imports (uncomment if testing as module) -->
  <!-- <script type="module">
    import { init } from './dist/nanify.esm.js';
    init({ 
      apiUrl: 'http://localhost:3001',
      debug: true 
    });
  </script> -->

</body>
</html>
```

### Direct API Usage

```bash
wget http://localhost:3001/image?site_id=your-site-id&prompt=a_peaceful_hamster
```

## Troubleshooting Common Issues

### Database Connection Errors

**Error:** `connection to server at "localhost" (::1), port 5432 failed`

**Solution:**
```bash
# Check if PostgreSQL is running
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Start if not running
brew services start postgresql@14  # macOS
sudo systemctl start postgresql     # Linux
```

### Port Already in Use

**Error:** `Port 3000 (or 3001) already in use`

**Solution:**
```bash
# Find process using the port
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=3002
```

### Gemini API Key Issues

**Error:** `Invalid API key` or `Gemini API error`

**Solutions:**
1. Get a valid API key from https://ai.google.dev/
2. Ensure the key is correctly set in [`api/.env`](api/.env:1)
3. Check if the key has the necessary permissions
4. Verify you haven't exceeded rate limits

### Database Migration Fails

**Error:** `Migration failed` or `Table already exists`

**Solution:**
```bash
# Drop and recreate database (WARNING: deletes all data)
psql postgres -c "DROP DATABASE nanify_imaging;"
psql postgres -c "CREATE DATABASE nanify_imaging;"

# Run migrations again
yarn migrate
```

### NextAuth Configuration Issues

**Error:** `NEXTAUTH_URL` or `NEXTAUTH_SECRET` errors

**Solution:**
```bash
# Generate a new secret
openssl rand -base64 32

# Ensure NEXTAUTH_URL matches your dashboard URL
NEXTAUTH_URL=http://localhost:3000
```

### CORS Errors in Browser

**Error:** `Access to fetch blocked by CORS policy`

**Solution:**
Check [`api/.env`](api/.env:1):
```bash
# Include your dashboard origin
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Image Generation Timeout

**Error:** Request timeout when generating images

**Solutions:**
1. Check internet connection (Gemini API requires internet)
2. Verify Gemini API key is valid and has quota
3. Try a simpler prompt to test
4. Check Gemini API status page

### Missing Dependencies

**Error:** Module not found errors

**Solution:**
```bash
# Clean install all dependencies
yarn clean
yarn install

# If still failing, try clearing yarn cache
yarn cache clean
yarn install
```

## Next Steps

Now that you have Nanify running locally:

1. **Explore the Dashboard**: Browse generated images, manage sites, monitor credit usage
2. **Read the API Documentation**: See [`api/API.md`](api/API.md:1) for detailed endpoint information

## Getting Help

- **Issues**: Check existing issues or create a new one on GitHub
- **Documentation**: Review [`PROJECT.md`](PROJECT.md:1) for architecture details
- **API Reference**: See [`api/API.md`](api/API.md:1) for endpoint documentation
- **Examples**: Check [`EXAMPLES.md`](EXAMPLES.md:1) for code samples

## Quick Reference

```bash
# Common Commands
yarn install          # Install dependencies
yarn migrate          # Run database migrations
yarn dev              # Start all services
yarn dev:api          # Start API only
yarn dev:dashboard    # Start dashboard only
yarn test             # Run all tests
yarn build            # Build all packages

# Database Commands
psql nanify_imaging   # Connect to database
yarn migrate          # Run migrations
yarn setup-test       # Setup test database

# Development
yarn workspace api dev         # Start API
yarn workspace dashboard dev   # Start dashboard
yarn workspace js-library build # Build library