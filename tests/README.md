# Nanify Integration Testing Suite

Comprehensive integration tests for the Nanify imaging platform, validating the entire system from database to API to frontend library.

## 📋 Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Test Components](#test-components)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Troubleshooting](#troubleshooting)
- [Manual Testing](#manual-testing)

## 🎯 Overview

This test suite validates:
- ✅ Database schema and queries
- ✅ API endpoint functionality
- ✅ Image generation and caching
- ✅ Credit management
- ✅ Origin validation
- ✅ Frontend library behavior
- ✅ Error handling

## 📦 Prerequisites

Before running tests, ensure you have:

### Required Services

1. **PostgreSQL Database** (running and accessible)
   ```bash
   # Check if PostgreSQL is running
   psql --version
   ```

2. **Node.js and npm/yarn** (v16 or higher)
   ```bash
   node --version
   npm --version
   ```

3. **API Server Dependencies** (installed)
   ```bash
   cd api
   npm install
   ```

### Optional (for full testing)

4. **Gemini API Key** (for actual image generation)
   - Without this, tests will use placeholder images
   - Get one from [Google AI Studio](https://makersuite.google.com/app/apikey)

5. **http-server** (for browser testing)
   ```bash
   npm install -g http-server
   ```

## 🚀 Quick Start

### 1. Set Up Test Environment

```bash
# Copy environment template
cp tests/.env.example tests/.env

# Edit tests/.env and configure:
# - DATABASE_URL (point to test database)
# - GEMINI_API_KEY (optional, for actual image generation)
nano tests/.env
```

### 2. Create Test Database

```bash
# Create a separate test database
createdb nanify_test

# Run migrations on test database
DATABASE_URL=postgresql://user:pass@localhost:5432/nanify_test npm run migrate
```

### 3. Install Test Dependencies

```bash
# Install node-fetch for API tests
npm install --save-dev node-fetch@2
npm install --save-dev @types/node-fetch@2

# Or add to root package.json devDependencies
```

### 4. Run All Tests

```bash
# Start API server (in one terminal)
cd api
npm run dev

# Run tests (in another terminal)
cd ..
ts-node tests/run-all-tests.ts
```

## 🧪 Test Components

### 1. Test Database Setup (`tests/setup-test-db.ts`)

**Purpose:** Initialize test database with required data

**What it does:**
- Creates test user account (`test@example.com`)
- Creates test sites (`test-site-001`, `test-site-002`)
- Adds initial credits (100 by default)
- Configures origin whitelists and style prompts

**Run individually:**
```bash
ts-node tests/setup-test-db.ts
```

**Output:**
```
=================================
Test Database Setup
=================================
✓ Test user created
  User ID: 1
  Email: test@example.com
  Credits: 100

✓ Created site "test-site-001"
  Origin Whitelist: *
  Style Prompt: none
```

### 2. API Integration Tests (`tests/api/integration-test.ts`)

**Purpose:** Test all API endpoints and scenarios

**Tests include:**
- Health endpoint validation
- Valid image generation requests
- Missing parameter validation (prompt, site_id)
- Invalid site_id handling
- Caching behavior (first request, cached request)
- Namespace parameter support
- Dimensions parameter support
- Caching disable functionality
- 404 for unknown routes

**Run individually:**
```bash
ts-node tests/api/integration-test.ts
```

**Output:**
```
=================================
API Integration Tests
=================================
✓ Health endpoint - PASS
✓ Valid image request - PASS
✓ Missing prompt validation - PASS
✓ Missing site_id validation - PASS
✓ Invalid site_id validation - PASS
✓ Caching - first request - PASS
✓ Caching - cached request - PASS
✓ Namespace parameter - PASS
✓ Dimensions parameter - PASS
✓ Caching disabled - PASS
✓ 404 for unknown route - PASS

=================================
Test Summary
=================================
Total Tests: 11
Passed: 11
Failed: 0
Success Rate: 100.0%
```

**Results saved to:** `tests/api/test-results.json`

### 3. Browser Test Page (`tests/browser/test-page.html`)

**Purpose:** Manual testing of the nanify.js frontend library

**Features:**
- Visual test interface
- Real-time status monitoring
- Multiple test scenarios
- Error logging
- Performance tracking

**Setup and run:**
```bash
# 1. Build the nanify.js library
cd js-library
npm run build

# 2. Serve the test page
cd ..
http-server tests/browser -p 8080

# 3. Open in browser
# Visit: http://localhost:8080/test-page.html
```

**Test scenarios included:**
1. **Basic Image Generation** - Standard prompts
2. **Alt Text Fallback** - Using alt attribute when prompt missing
3. **Grey Placeholder** - Missing prompt and alt text
4. **Different Sizes** - Width/height parameters
5. **Namespace Usage** - Categorization support
6. **Caching Behavior** - Duplicate prompts served from cache

### 4. Master Test Runner (`tests/run-all-tests.ts`)

**Purpose:** Orchestrate all automated tests

**Execution phases:**
1. Check database connection
2. Check API server availability
3. Setup test database
4. Run API integration tests

**Run:**
```bash
ts-node tests/run-all-tests.ts
```

**Output:**
```
=================================
Nanify Integration Test Suite
=================================
✓ Check Database Connection - PASSED (45ms)
✓ Check API Server - PASSED (123ms)
✓ Check Test Database - PASSED (856ms)
⏳ Run API Integration Tests - RUNNING
...
```

**Results saved to:** `tests/test-execution-report.json`

## 📊 Test Coverage

### Database Tests
- ✅ User creation and authentication
- ✅ Site creation and configuration
- ✅ Credit balance management
- ✅ Image metadata storage
- ✅ Transaction recording

### API Endpoint Tests
- ✅ `/health` - Server health check
- ✅ `/image` - Image generation with all parameters
- ✅ Error responses (400, 401, 402, 404)
- ✅ Content-Type headers
- ✅ Cache-Control headers

### Business Logic Tests
- ✅ Origin validation (whitelist checking)
- ✅ Credit deduction on image generation
- ✅ Cache key generation and lookup
- ✅ Duplicate request handling (caching)
- ✅ Style prompt application
- ✅ Namespace support

### Frontend Library Tests
- ✅ Library initialization
- ✅ Image tag detection (`mimetype="image/text-prompt"`)
- ✅ Prompt/alt text extraction
- ✅ API URL construction
- ✅ Error handling (missing parameters)
- ✅ Placeholder rendering

## 🔧 Troubleshooting

### Database Connection Errors

**Error:** `Failed to connect to database`

**Solutions:**
1. Check PostgreSQL is running: `pg_isready`
2. Verify DATABASE_URL in `tests/.env`
3. Ensure test database exists: `createdb nanify_test`
4. Check database credentials

### API Server Not Running

**Error:** `Cannot connect to API server at http://localhost:3001`

**Solutions:**
1. Start the API server: `cd api && npm run dev`
2. Check the port (default: 3001)
3. Verify API_URL in `tests/.env`
4. Check for port conflicts: `lsof -i :3001`

### Missing Dependencies

**Error:** `Cannot find module 'node-fetch'`

**Solutions:**
```bash
# Install missing dependencies
npm install --save-dev node-fetch@2 @types/node-fetch@2
npm install --save-dev pg @types/pg
npm install --save-dev bcrypt @types/bcrypt
npm install --save-dev dotenv
```

### Image Generation Fails

**Error:** `Image generation failed` or placeholder images shown

**Possible causes:**
1. **Missing GEMINI_API_KEY** - Add to `api/.env`
2. **Insufficient credits** - Run setup script to add credits
3. **API rate limiting** - Wait and retry
4. **Invalid prompts** - Check prompt text is valid

**Solutions:**
```bash
# Add credits to test user
ts-node tests/setup-test-db.ts

# Check API logs
cd api
npm run dev  # Watch for error messages
```

### Browser Test Page Issues

**Error:** Library not loading or images not transforming

**Solutions:**
1. Build the library: `cd js-library && npm run build`
2. Check browser console for errors (F12)
3. Verify API server is running
4. Check CORS settings allow localhost
5. Ensure test database is set up

### TypeScript Compilation Errors

**Error:** `TS2307: Cannot find module`

**Solutions:**
```bash
# Install TypeScript and dependencies
npm install --save-dev typescript ts-node
npm install --save-dev @types/node

# Check tsconfig.json exists
# Run with explicit config if needed
ts-node --project api/tsconfig.json tests/setup-test-db.ts
```

## 🔍 Manual Testing

### Browser Testing Procedure

1. **Prepare Environment**
   ```bash
   # Terminal 1: Start API server
   cd api && npm run dev
   
   # Terminal 2: Build library and serve test page
   cd js-library && npm run build
   cd ..
   http-server tests/browser -p 8080
   ```

2. **Open Test Page**
   - Navigate to `http://localhost:8080/test-page.html`
   - Watch the status panel update

3. **Verify Each Test Section**
   - ✅ Basic images should load
   - ✅ Alt text fallback should work
   - ✅ Missing prompt should show grey placeholder
   - ✅ Different sizes should render correctly
   - ✅ Namespace images should load
   - ✅ Cached images should load faster (check timing)

4. **Check Browser Console**
   - Open DevTools (F12)
   - Look for `[Nanify]` debug logs
   - Verify no errors

5. **Inspect Network Tab**
   - Check API calls to `/image` endpoint
   - Verify query parameters are correct
   - Check response Content-Type
   - Compare timing for cached vs. new requests

### Manual API Testing with cURL

```bash
# Test health endpoint
curl http://localhost:3001/health

# Test valid image request
curl -I "http://localhost:3001/image?prompt=test_image&site_id=test-site-001"

# Test missing prompt (should return 400)
curl -I "http://localhost:3001/image?site_id=test-site-001"

# Test invalid site_id (should return 401)
curl -I "http://localhost:3001/image?prompt=test&site_id=invalid-site"

# Test with all parameters
curl -I "http://localhost:3001/image?prompt=robot&site_id=test-site-001&namespace=test&width=800&height=600&caching=true"
```

## 📝 Test Results

After running tests, check these files for detailed results:

- **API Integration Tests:** `tests/api/test-results.json`
- **Master Test Report:** `tests/test-execution-report.json`

Example test result structure:
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "apiUrl": "http://localhost:3001",
  "totalTests": 11,
  "passed": 11,
  "failed": 0,
  "results": [
    {
      "name": "Health endpoint",
      "passed": true,
      "details": { "status": "ok" }
    }
  ]
}
```

## 🎓 Best Practices

### Before Running Tests

1. Always use a **separate test database**
2. Ensure API server has latest code changes
3. Rebuild frontend library after changes
4. Review test fixtures for relevance

### During Development

1. Run tests after each major change
2. Keep test data realistic
3. Update tests when adding features
4. Document new test scenarios

### Continuous Integration

For CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
test:
  - name: Setup test database
    run: |
      createdb nanify_test
      DATABASE_URL=$TEST_DB npm run migrate
      
  - name: Run integration tests
    run: ts-node tests/run-all-tests.ts
```

## 🤝 Contributing

When adding new tests:

1. Follow existing test structure
2. Add to appropriate test file
3. Update this README with new test info
4. Ensure tests are idempotent
5. Add proper error messages

## 📚 Additional Resources

- [Project Documentation](../PROJECT.md)
- [API Documentation](../api/README.md)
- [Frontend Library Docs](../js-library/README.md)
- [Database Schema](../database/migrations/001_initial_schema.sql)

## 🆘 Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Review test output and error messages
3. Check server logs (API and database)
4. Verify environment configuration
5. Ensure all prerequisites are met

---

**Last Updated:** 2024-01-15  
**Test Suite Version:** 1.0.0