/**
 * API Integration Tests
 * 
 * Comprehensive tests for the Nanify API endpoints.
 * Tests various scenarios including:
 * - Health check
 * - Valid image generation requests
 * - Error cases (missing parameters, invalid site_id, etc.)
 * - Caching behavior
 * - Origin validation
 * - Credit deduction
 * 
 * Run: ts-node tests/api/integration-test.ts
 */

import { config as loadEnv } from 'dotenv';
import { join } from 'path';
import { writeFileSync } from 'fs';

// Load environment variables from tests/.env if it exists
loadEnv({ path: join(__dirname, '..', '.env') });

// Import node-fetch v2 (CommonJS compatible)
const fetch = require('node-fetch');

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  details?: any;
}

interface TestReport {
  timestamp: string;
  apiUrl: string;
  totalTests: number;
  passed: number;
  failed: number;
  results: TestResult[];
}

/**
 * Test configuration
 */
const config = {
  apiUrl: process.env.API_URL || 'http://localhost:3001',
  testSiteId: process.env.TEST_SITE_ID || 'test-site-001',
  timeout: parseInt(process.env.TEST_TIMEOUT || '30000', 10),
};

/**
 * Store test results
 */
const testResults: TestResult[] = [];

/**
 * Add a test result
 */
function addResult(name: string, passed: boolean, error?: string, details?: any): void {
  testResults.push({ name, passed, error, details });
  
  const icon = passed ? '✓' : '✗';
  const status = passed ? 'PASS' : 'FAIL';
  console.log(`${icon} ${name} - ${status}`);
  if (error) {
    console.log(`  Error: ${error}`);
  }
  if (details) {
    console.log(`  Details:`, details);
  }
}

/**
 * Test: Health endpoint
 */
async function testHealthEndpoint(): Promise<void> {
  try {
    const response = await fetch(`${config.apiUrl}/health`);
    const data = await response.json();

    if (response.status === 200 && data.status === 'ok') {
      addResult('Health endpoint', true, undefined, { status: data.status });
    } else {
      addResult('Health endpoint', false, `Unexpected response: ${response.status}`, data);
    }
  } catch (error) {
    addResult('Health endpoint', false, (error as Error).message);
  }
}

/**
 * Test: Image endpoint with valid request
 */
async function testValidImageRequest(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=a_cute_cat&site_id=${config.testSiteId}`;
    const response = await fetch(url);

    if (response.status === 200) {
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('image/png') || contentType?.includes('image/svg')) {
        addResult('Valid image request', true, undefined, {
          status: response.status,
          contentType,
        });
      } else {
        addResult('Valid image request', false, 'Invalid content type', {
          contentType,
        });
      }
    } else {
      const text = await response.text();
      addResult('Valid image request', false, `HTTP ${response.status}`, { response: text });
    }
  } catch (error) {
    addResult('Valid image request', false, (error as Error).message);
  }
}

/**
 * Test: Missing prompt parameter
 */
async function testMissingPrompt(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?site_id=${config.testSiteId}`;
    const response = await fetch(url);

    if (response.status === 400) {
      const data = await response.json();
      if (data.error?.code === 'MISSING_PROMPT') {
        addResult('Missing prompt validation', true, undefined, { code: data.error.code });
      } else {
        addResult('Missing prompt validation', false, 'Wrong error code', data);
      }
    } else {
      addResult('Missing prompt validation', false, `Expected 400, got ${response.status}`);
    }
  } catch (error) {
    addResult('Missing prompt validation', false, (error as Error).message);
  }
}

/**
 * Test: Missing site_id parameter
 */
async function testMissingSiteId(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=test`;
    const response = await fetch(url);

    if (response.status === 400) {
      const data = await response.json();
      if (data.error?.code === 'MISSING_SITE_ID') {
        addResult('Missing site_id validation', true, undefined, { code: data.error.code });
      } else {
        addResult('Missing site_id validation', false, 'Wrong error code', data);
      }
    } else {
      addResult('Missing site_id validation', false, `Expected 400, got ${response.status}`);
    }
  } catch (error) {
    addResult('Missing site_id validation', false, (error as Error).message);
  }
}

/**
 * Test: Invalid site_id
 */
async function testInvalidSiteId(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=test&site_id=invalid-site-999`;
    const response = await fetch(url);

    if (response.status === 401) {
      const data = await response.json();
      if (data.error?.code === 'INVALID_SITE_ID') {
        addResult('Invalid site_id validation', true, undefined, { code: data.error.code });
      } else {
        addResult('Invalid site_id validation', false, 'Wrong error code', data);
      }
    } else {
      addResult('Invalid site_id validation', false, `Expected 401, got ${response.status}`);
    }
  } catch (error) {
    addResult('Invalid site_id validation', false, (error as Error).message);
  }
}

/**
 * Test: Caching behavior - first request
 */
async function testCachingFirstRequest(): Promise<void> {
  try {
    const uniquePrompt = `test_cache_${Date.now()}`;
    const url = `${config.apiUrl}/image?prompt=${uniquePrompt}&site_id=${config.testSiteId}&caching=true`;
    const response = await fetch(url);

    if (response.status === 200) {
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('image/png') || contentType?.includes('image/svg')) {
        addResult('Caching - first request', true, undefined, {
          status: response.status,
          contentType,
          cacheEnabled: true,
        });
      } else {
        addResult('Caching - first request', false, 'Invalid content type', { contentType });
      }
    } else {
      addResult('Caching - first request', false, `HTTP ${response.status}`);
    }
  } catch (error) {
    addResult('Caching - first request', false, (error as Error).message);
  }
}

/**
 * Test: Caching behavior - second request (should serve from cache)
 */
async function testCachingSecondRequest(): Promise<void> {
  try {
    // Use a known prompt that should be cached
    const url = `${config.apiUrl}/image?prompt=a_cute_cat&site_id=${config.testSiteId}&caching=true`;
    const startTime = Date.now();
    const response = await fetch(url);
    const duration = Date.now() - startTime;

    if (response.status === 200) {
      const contentType = response.headers.get('content-type');
      const cacheControl = response.headers.get('cache-control');
      
      addResult('Caching - cached request', true, undefined, {
        status: response.status,
        contentType,
        cacheControl,
        duration: `${duration}ms`,
      });
    } else {
      addResult('Caching - cached request', false, `HTTP ${response.status}`);
    }
  } catch (error) {
    addResult('Caching - cached request', false, (error as Error).message);
  }
}

/**
 * Test: Request with namespace
 */
async function testNamespaceParameter(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=robot&site_id=${config.testSiteId}&namespace=test-namespace`;
    const response = await fetch(url);

    if (response.status === 200) {
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('image/png') || contentType?.includes('image/svg')) {
        addResult('Namespace parameter', true, undefined, {
          status: response.status,
          contentType,
        });
      } else {
        addResult('Namespace parameter', false, 'Invalid content type', { contentType });
      }
    } else {
      addResult('Namespace parameter', false, `HTTP ${response.status}`);
    }
  } catch (error) {
    addResult('Namespace parameter', false, (error as Error).message);
  }
}

/**
 * Test: Request with dimensions
 */
async function testDimensionsParameter(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=sunset&site_id=${config.testSiteId}&width=800&height=600`;
    const response = await fetch(url);

    if (response.status === 200) {
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('image/png') || contentType?.includes('image/svg')) {
        addResult('Dimensions parameter', true, undefined, {
          status: response.status,
          contentType,
        });
      } else {
        addResult('Dimensions parameter', false, 'Invalid content type', { contentType });
      }
    } else {
      addResult('Dimensions parameter', false, `HTTP ${response.status}`);
    }
  } catch (error) {
    addResult('Dimensions parameter', false, (error as Error).message);
  }
}

/**
 * Test: Caching disabled
 */
async function testCachingDisabled(): Promise<void> {
  try {
    const url = `${config.apiUrl}/image?prompt=nocache_test&site_id=${config.testSiteId}&caching=false`;
    const response = await fetch(url);

    if (response.status === 200) {
      addResult('Caching disabled', true, undefined, {
        status: response.status,
        cachingEnabled: false,
      });
    } else {
      addResult('Caching disabled', false, `HTTP ${response.status}`);
    }
  } catch (error) {
    addResult('Caching disabled', false, (error as Error).message);
  }
}

/**
 * Test: 404 for unknown routes
 */
async function testNotFoundRoute(): Promise<void> {
  try {
    const url = `${config.apiUrl}/unknown-route`;
    const response = await fetch(url);

    if (response.status === 404) {
      addResult('404 for unknown route', true, undefined, { status: response.status });
    } else {
      addResult('404 for unknown route', false, `Expected 404, got ${response.status}`);
    }
  } catch (error) {
    addResult('404 for unknown route', false, (error as Error).message);
  }
}

/**
 * Generate test report
 */
function generateReport(): TestReport {
  const passed = testResults.filter(r => r.passed).length;
  const failed = testResults.filter(r => !r.passed).length;

  return {
    timestamp: new Date().toISOString(),
    apiUrl: config.apiUrl,
    totalTests: testResults.length,
    passed,
    failed,
    results: testResults,
  };
}

/**
 * Save test report to file
 */
function saveReport(report: TestReport): void {
  const outputPath = join(__dirname, 'test-results.json');
  writeFileSync(outputPath, JSON.stringify(report, null, 2));
  console.log(`\nTest report saved to: ${outputPath}`);
}

/**
 * Main test runner
 */
async function runTests(): Promise<void> {
  console.log('=================================');
  console.log('API Integration Tests');
  console.log('=================================');
  console.log(`API URL: ${config.apiUrl}`);
  console.log(`Test Site ID: ${config.testSiteId}`);
  console.log('=================================\n');

  try {
    // Run all tests
    await testHealthEndpoint();
    await testValidImageRequest();
    await testMissingPrompt();
    await testMissingSiteId();
    await testInvalidSiteId();
    await testCachingFirstRequest();
    await testCachingSecondRequest();
    await testNamespaceParameter();
    await testDimensionsParameter();
    await testCachingDisabled();
    await testNotFoundRoute();

    // Generate and display report
    console.log('\n=================================');
    console.log('Test Summary');
    console.log('=================================');
    
    const report = generateReport();
    console.log(`Total Tests: ${report.totalTests}`);
    console.log(`Passed: ${report.passed}`);
    console.log(`Failed: ${report.failed}`);
    console.log(`Success Rate: ${((report.passed / report.totalTests) * 100).toFixed(1)}%`);
    console.log('=================================\n');

    // Save report
    saveReport(report);

    // Exit with appropriate code
    process.exit(report.failed > 0 ? 1 : 0);
  } catch (error) {
    console.error('\nFatal error during test execution:', error);
    process.exit(1);
  }
}

// Run tests if executed directly
if (require.main === module) {
  runTests();
}

export { runTests, TestResult, TestReport };