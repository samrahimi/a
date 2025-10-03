/**
 * Master Test Runner
 * 
 * Orchestrates all integration tests for the Nanify system.
 * 
 * Prerequisites:
 * - PostgreSQL database running
 * - API server running (http://localhost:3001)
 * - Environment variables configured (tests/.env)
 * 
 * Run: ts-node tests/run-all-tests.ts
 */

import { config as loadEnv } from 'dotenv';
import { join } from 'path';
import { writeFileSync, existsSync } from 'fs';
import { Pool } from 'pg';
import { setupTestDatabase } from './setup-test-db';
import { runTests as runApiTests } from './api/integration-test';

const fetch = require('node-fetch');

// Load environment variables
loadEnv({ path: join(__dirname, '.env') });

interface TestPhase {
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'skipped';
  duration?: number;
  error?: string;
  details?: any;
}

interface MasterTestReport {
  timestamp: string;
  environment: {
    databaseUrl: string;
    apiUrl: string;
    testSiteId: string;
  };
  phases: TestPhase[];
  summary: {
    totalPhases: number;
    passed: number;
    failed: number;
    skipped: number;
    totalDuration: number;
  };
}

/**
 * Test configuration
 */
const config = {
  databaseUrl: process.env.DATABASE_URL || '',
  apiUrl: process.env.API_URL || 'http://localhost:3001',
  testSiteId: process.env.TEST_SITE_ID || 'test-site-001',
};

/**
 * Test phases to run
 */
const phases: TestPhase[] = [
  { name: 'Check Database Connection', status: 'pending' },
  { name: 'Check API Server', status: 'pending' },
  { name: 'Setup Test Database', status: 'pending' },
  { name: 'Run API Integration Tests', status: 'pending' },
];

/**
 * Print a section header
 */
function printHeader(text: string): void {
  const line = '='.repeat(text.length + 4);
  console.log(`\n${line}`);
  console.log(`  ${text}`);
  console.log(`${line}\n`);
}

/**
 * Print a phase status
 */
function printPhaseStatus(phase: TestPhase): void {
  const icon = phase.status === 'passed' ? '✓' : 
               phase.status === 'failed' ? '✗' : 
               phase.status === 'running' ? '⏳' :
               phase.status === 'skipped' ? '⊘' : '○';
  
  let statusText = phase.status.toUpperCase();
  if (phase.duration !== undefined) {
    statusText += ` (${phase.duration}ms)`;
  }
  
  console.log(`${icon} ${phase.name} - ${statusText}`);
  
  if (phase.error) {
    console.log(`  Error: ${phase.error}`);
  }
}

/**
 * Update phase status
 */
function updatePhase(name: string, status: TestPhase['status'], error?: string, details?: any): void {
  const phase = phases.find(p => p.name === name);
  if (phase) {
    phase.status = status;
    if (error) phase.error = error;
    if (details) phase.details = details;
  }
}

/**
 * Run a phase with timing
 */
async function runPhase(name: string, fn: () => Promise<void>): Promise<void> {
  const phase = phases.find(p => p.name === name);
  if (!phase) return;

  phase.status = 'running';
  printPhaseStatus(phase);
  
  const startTime = Date.now();
  
  try {
    await fn();
    phase.duration = Date.now() - startTime;
    phase.status = 'passed';
    printPhaseStatus(phase);
  } catch (error) {
    phase.duration = Date.now() - startTime;
    phase.status = 'failed';
    phase.error = (error as Error).message;
    printPhaseStatus(phase);
    throw error;
  }
}

/**
 * Check if database is accessible
 */
async function checkDatabaseConnection(): Promise<void> {
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL not configured in tests/.env');
  }

  const pool = new Pool({ connectionString: config.databaseUrl });
  
  try {
    const result = await pool.query('SELECT NOW()');
    console.log(`  Database time: ${result.rows[0].now}`);
  } finally {
    await pool.end();
  }
}

/**
 * Check if API server is running
 */
async function checkApiServer(): Promise<void> {
  try {
    const response = await fetch(`${config.apiUrl}/health`, {
      timeout: 5000,
    });
    
    if (response.status !== 200) {
      throw new Error(`API server returned status ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`  API status: ${data.status}`);
    console.log(`  API environment: ${data.environment}`);
  } catch (error) {
    if ((error as any).code === 'ECONNREFUSED') {
      throw new Error(`Cannot connect to API server at ${config.apiUrl}. Is it running?`);
    }
    throw error;
  }
}

/**
 * Run database setup
 */
async function runDatabaseSetup(): Promise<void> {
  const result = await setupTestDatabase();
  console.log(`  User ID: ${result.user.id}`);
  console.log(`  Sites created: ${result.sites.length}`);
}

/**
 * Run API integration tests
 */
async function runApiIntegrationTests(): Promise<void> {
  console.log('  Running API integration tests...');
  console.log('  (See detailed output below)\n');
  console.log('  ' + '-'.repeat(50));
  
  // The runApiTests function will exit the process, so we need to handle this differently
  // For now, we'll just indicate that it's running
  await runApiTests();
}

/**
 * Generate and save master test report
 */
function generateReport(): MasterTestReport {
  const passed = phases.filter(p => p.status === 'passed').length;
  const failed = phases.filter(p => p.status === 'failed').length;
  const skipped = phases.filter(p => p.status === 'skipped').length;
  const totalDuration = phases.reduce((sum, p) => sum + (p.duration || 0), 0);

  return {
    timestamp: new Date().toISOString(),
    environment: {
      databaseUrl: config.databaseUrl.replace(/:[^:@]+@/, ':****@'),
      apiUrl: config.apiUrl,
      testSiteId: config.testSiteId,
    },
    phases,
    summary: {
      totalPhases: phases.length,
      passed,
      failed,
      skipped,
      totalDuration,
    },
  };
}

/**
 * Save report to file
 */
function saveReport(report: MasterTestReport): void {
  const outputPath = join(__dirname, 'test-execution-report.json');
  writeFileSync(outputPath, JSON.stringify(report, null, 2));
  console.log(`\nMaster test report saved to: ${outputPath}`);
}

/**
 * Print final summary
 */
function printSummary(report: MasterTestReport): void {
  printHeader('Test Execution Summary');
  
  console.log('Environment:');
  console.log(`  Database: ${report.environment.databaseUrl}`);
  console.log(`  API URL: ${report.environment.apiUrl}`);
  console.log(`  Test Site: ${report.environment.testSiteId}`);
  console.log('');
  
  console.log('Results:');
  console.log(`  Total Phases: ${report.summary.totalPhases}`);
  console.log(`  ✓ Passed: ${report.summary.passed}`);
  console.log(`  ✗ Failed: ${report.summary.failed}`);
  console.log(`  ⊘ Skipped: ${report.summary.skipped}`);
  console.log(`  Total Duration: ${report.summary.totalDuration}ms`);
  console.log('');
  
  if (report.summary.failed > 0) {
    console.log('Failed Phases:');
    phases.filter(p => p.status === 'failed').forEach(phase => {
      console.log(`  - ${phase.name}: ${phase.error}`);
    });
    console.log('');
  }
}

/**
 * Main test execution
 */
async function main(): Promise<void> {
  printHeader('Nanify Integration Test Suite');
  
  console.log('Configuration:');
  console.log(`  Database: ${config.databaseUrl.replace(/:[^:@]+@/, ':****@')}`);
  console.log(`  API URL: ${config.apiUrl}`);
  console.log(`  Test Site ID: ${config.testSiteId}`);
  console.log('');
  
  // Check for .env file
  const envPath = join(__dirname, '.env');
  if (!existsSync(envPath)) {
    console.log('⚠️  Warning: tests/.env not found. Using default configuration.');
    console.log('   Copy tests/.env.example to tests/.env and configure as needed.');
    console.log('');
  }
  
  let allPassed = true;
  
  try {
    // Phase 1: Check Database
    await runPhase('Check Database Connection', checkDatabaseConnection);
    
    // Phase 2: Check API Server
    await runPhase('Check API Server', checkApiServer);
    
    // Phase 3: Setup Database
    await runPhase('Setup Test Database', runDatabaseSetup);
    
    // Phase 4: Run API Tests
    // Note: This will exit the process with the test results
    console.log('\n⏳ Run API Integration Tests - RUNNING');
    await runApiIntegrationTests();
    
  } catch (error) {
    allPassed = false;
    console.error('\n❌ Test execution failed:', (error as Error).message);
  }
  
  // Generate and save report
  const report = generateReport();
  saveReport(report);
  
  // Print summary
  printSummary(report);
  
  // Exit with appropriate code
  if (!allPassed || report.summary.failed > 0) {
    console.log('❌ Some tests failed. Please review the errors above.');
    process.exit(1);
  } else {
    console.log('✅ All prerequisite checks passed!');
    console.log('   API integration tests are running...');
    // The API tests will exit the process when complete
  }
}

// Run main function
if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { main as runAllTests };