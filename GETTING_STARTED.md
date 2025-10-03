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
# Test Database (use separate database for testing)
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
    <title>Nanify Test</title>
</head>
<body>
    <h1>Nanify Image Test</h1>
    
    <!-- Declarative image tag -->
    <img 
        data-nanify
        data-api-key="your_api_key_here"
        data-namespace="blog"
        data-prompt="A serene mountain landscape at sunset"
        alt="Mountain landscape"
    />
    
    <!-- Include the Nanify library -->
    <script src="http://localhost:3001/nanify.js"></script>
    <script>
        // Initialize Nanify
        Nanify.init();
    </script>
</body>
</html>
```

### Using the JavaScript Library

```javascript
// Initialize with your API key
Nanify.init({
    apiKey: 'your_api_key_here',
    apiUrl: 'http://localhost:3001'
});

// Generate an image programmatically
Nanify.generate({
    prompt: 'A futuristic city skyline',
    namespace: 'blog',
    width: 512,
    height: 512
}).then(result => {
    console.log('Image URL:', result.url);
    console.log('Image ID:', result.id);
});
```

### Direct API Usage

```bash
curl -X POST http://localhost:3001/image \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "your_api_key_here",
    "namespace": "blog",
    "prompt": "A peaceful garden with flowers",
    "width": 512,
    "height": 512
  }'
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
3. **Check Examples**: View [`EXAMPLES.md`](EXAMPLES.md:1) for more usage patterns
4. **Run Tests**: Execute `yarn test` to verify everything works
5. **Prepare for Deployment**: Read [`DEPLOYMENT.md`](DEPLOYMENT.md:1) when ready for production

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