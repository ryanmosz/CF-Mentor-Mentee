#!/usr/bin/env node

/**
 * Comprehensive Test Runner
 * Orchestrates different types of tests and generates consolidated reports
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const util = require('util');

const execAsync = util.promisify(exec);

class TestRunner {
  constructor() {
    this.results = {
      unit: { passed: false, coverage: 0, duration: 0 },
      integration: { passed: false, coverage: 0, duration: 0 },
      e2e: { passed: false, duration: 0 },
      performance: { passed: false, metrics: {}, duration: 0 },
      lint: { passed: false, duration: 0 },
      typecheck: { passed: false, duration: 0 },
    };
    this.startTime = Date.now();
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const colors = {
      info: '\x1b[36m',    // Cyan
      success: '\x1b[32m', // Green
      error: '\x1b[31m',   // Red
      warning: '\x1b[33m', // Yellow
      reset: '\x1b[0m',    // Reset
    };
    
    console.log(`${colors[type]}[${timestamp}] ${message}${colors.reset}`);
  }

  async runCommand(command, name, timeout = 300000) {
    this.log(`Starting ${name}...`, 'info');
    const startTime = Date.now();

    try {
      const { stdout, stderr } = await execAsync(command, { 
        timeout,
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      });
      
      const duration = Date.now() - startTime;
      this.log(`${name} completed successfully in ${duration}ms`, 'success');
      
      return { success: true, stdout, stderr, duration };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.log(`${name} failed after ${duration}ms: ${error.message}`, 'error');
      
      return { success: false, error: error.message, duration };
    }
  }

  async runTypeCheck() {
    this.log('Running TypeScript type checking...', 'info');
    const result = await this.runCommand('npm run type-check', 'TypeScript Check');
    
    this.results.typecheck = {
      passed: result.success,
      duration: result.duration,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  async runLint() {
    this.log('Running ESLint...', 'info');
    const result = await this.runCommand('npm run lint', 'ESLint');
    
    this.results.lint = {
      passed: result.success,
      duration: result.duration,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  async runUnitTests() {
    this.log('Running unit tests...', 'info');
    const result = await this.runCommand(
      'npm run test -- --coverage --testPathIgnorePatterns=integration --testPathIgnorePatterns=e2e --passWithNoTests',
      'Unit Tests'
    );
    
    let coverage = 0;
    if (result.success && result.stdout) {
      // Extract coverage from Jest output
      const coverageMatch = result.stdout.match(/All files[^|]*\|\s*(\d+(?:\.\d+)?)/);
      if (coverageMatch) {
        coverage = parseFloat(coverageMatch[1]);
      }
    }
    
    this.results.unit = {
      passed: result.success,
      duration: result.duration,
      coverage,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  async runIntegrationTests() {
    this.log('Running integration tests...', 'info');
    const result = await this.runCommand(
      'npm run test -- --testPathPattern=integration --coverage',
      'Integration Tests',
      600000 // 10 minutes timeout for integration tests
    );
    
    let coverage = 0;
    if (result.success && result.stdout) {
      const coverageMatch = result.stdout.match(/All files[^|]*\|\s*(\d+(?:\.\d+)?)/);
      if (coverageMatch) {
        coverage = parseFloat(coverageMatch[1]);
      }
    }
    
    this.results.integration = {
      passed: result.success,
      duration: result.duration,
      coverage,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  async runPerformanceTests() {
    this.log('Running performance tests...', 'info');
    const result = await this.runCommand(
      'npm run test -- --testPathPattern=performance',
      'Performance Tests',
      900000 // 15 minutes timeout for performance tests
    );
    
    // Extract performance metrics from output
    const metrics = {};
    if (result.success && result.stdout) {
      // Parse performance metrics if available
      const metricsMatch = result.stdout.match(/Performance Report: ({.*})/);
      if (metricsMatch) {
        try {
          Object.assign(metrics, JSON.parse(metricsMatch[1]));
        } catch (e) {
          this.log('Failed to parse performance metrics', 'warning');
        }
      }
    }
    
    this.results.performance = {
      passed: result.success,
      duration: result.duration,
      metrics,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  async runE2ETests() {
    this.log('Running E2E tests...', 'info');
    
    // First, check if server is running
    try {
      await execAsync('curl -s http://localhost:3000/api/health', { timeout: 5000 });
      this.log('Development server is already running', 'info');
    } catch (error) {
      this.log('Development server not running, starting...', 'warning');
      // Start development server
      const serverProcess = spawn('npm', ['run', 'dev'], {
        stdio: 'pipe',
        detached: true,
      });
      
      // Wait for server to start
      await new Promise((resolve) => setTimeout(resolve, 10000));
      
      // Check if server started successfully
      try {
        await execAsync('curl -s http://localhost:3000/api/health', { timeout: 5000 });
        this.log('Development server started successfully', 'success');
      } catch (error) {
        this.log('Failed to start development server', 'error');
        return false;
      }
    }
    
    const result = await this.runCommand(
      'npm run e2e',
      'E2E Tests',
      1200000 // 20 minutes timeout for E2E tests
    );
    
    this.results.e2e = {
      passed: result.success,
      duration: result.duration,
      output: result.success ? result.stdout : result.error,
    };
    
    return result.success;
  }

  generateReport() {
    const totalDuration = Date.now() - this.startTime;
    const totalTests = Object.keys(this.results).length;
    const passedTests = Object.values(this.results).filter(r => r.passed).length;
    
    const report = {
      summary: {
        timestamp: new Date().toISOString(),
        totalDuration: `${(totalDuration / 1000).toFixed(2)}s`,
        totalTests,
        passedTests,
        successRate: `${((passedTests / totalTests) * 100).toFixed(1)}%`,
        status: passedTests === totalTests ? 'PASSED' : 'FAILED',
      },
      results: this.results,
      recommendations: this.generateRecommendations(),
    };
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Coverage recommendations
    if (this.results.unit.coverage < 80) {
      recommendations.push(`Unit test coverage is ${this.results.unit.coverage}%. Consider adding more unit tests to reach 80% target.`);
    }
    
    if (this.results.integration.coverage < 70) {
      recommendations.push(`Integration test coverage is ${this.results.integration.coverage}%. Consider adding more integration tests.`);
    }
    
    // Performance recommendations
    if (this.results.performance.metrics.averageResponseTime > 1000) {
      recommendations.push('Average API response time is over 1 second. Consider performance optimizations.');
    }
    
    // Failed test recommendations
    const failedTests = Object.entries(this.results)
      .filter(([_, result]) => !result.passed)
      .map(([testType, _]) => testType);
    
    if (failedTests.length > 0) {
      recommendations.push(`The following test suites failed: ${failedTests.join(', ')}. Review the test output for details.`);
    }
    
    if (recommendations.length === 0) {
      recommendations.push('All tests passed! Consider adding more edge case tests to improve robustness.');
    }
    
    return recommendations;
  }

  async saveReport(report) {
    const reportsDir = path.join(__dirname, '..', 'test-reports');
    
    // Create reports directory if it doesn't exist
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = path.join(reportsDir, `test-report-${timestamp}.json`);
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    this.log(`Test report saved to ${reportPath}`, 'info');
    
    // Also save as latest report
    const latestReportPath = path.join(reportsDir, 'latest-test-report.json');
    fs.writeFileSync(latestReportPath, JSON.stringify(report, null, 2));
    
    return reportPath;
  }

  displayReport(report) {
    console.log('\n' + '='.repeat(80));
    console.log('                    TEST EXECUTION REPORT');
    console.log('='.repeat(80));
    
    console.log(`\nStatus: ${report.summary.status}`);
    console.log(`Total Duration: ${report.summary.totalDuration}`);
    console.log(`Tests Passed: ${report.summary.passedTests}/${report.summary.totalTests} (${report.summary.successRate})`);
    
    console.log('\nDetailed Results:');
    console.log('-'.repeat(80));
    
    Object.entries(report.results).forEach(([testType, result]) => {
      const status = result.passed ? '✅ PASS' : '❌ FAIL';
      const duration = `${(result.duration / 1000).toFixed(2)}s`;
      
      console.log(`${testType.padEnd(15)} ${status.padEnd(10)} ${duration}`);
      
      if (result.coverage !== undefined) {
        console.log(`${' '.repeat(15)} Coverage: ${result.coverage.toFixed(1)}%`);
      }
      
      if (result.metrics && Object.keys(result.metrics).length > 0) {
        console.log(`${' '.repeat(15)} Metrics: ${JSON.stringify(result.metrics)}`);
      }
    });
    
    if (report.recommendations.length > 0) {
      console.log('\nRecommendations:');
      console.log('-'.repeat(80));
      report.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }

  async run(options = {}) {
    const {
      skipLint = false,
      skipTypeCheck = false,
      skipUnit = false,
      skipIntegration = false,
      skipE2E = false,
      skipPerformance = false,
      generateReportOnly = false,
    } = options;
    
    this.log('Starting comprehensive test execution...', 'info');
    
    const testSequence = [
      { name: 'TypeScript Check', fn: () => this.runTypeCheck(), skip: skipTypeCheck },
      { name: 'Lint', fn: () => this.runLint(), skip: skipLint },
      { name: 'Unit Tests', fn: () => this.runUnitTests(), skip: skipUnit },
      { name: 'Integration Tests', fn: () => this.runIntegrationTests(), skip: skipIntegration },
      { name: 'Performance Tests', fn: () => this.runPerformanceTests(), skip: skipPerformance },
      { name: 'E2E Tests', fn: () => this.runE2ETests(), skip: skipE2E },
    ];
    
    for (const test of testSequence) {
      if (test.skip) {
        this.log(`Skipping ${test.name}`, 'warning');
        continue;
      }
      
      const success = await test.fn();
      if (!success && !generateReportOnly) {
        this.log(`${test.name} failed, stopping execution`, 'error');
        break;
      }
    }
    
    const report = this.generateReport();
    await this.saveReport(report);
    this.displayReport(report);
    
    return report.summary.status === 'PASSED';
  }
}

// CLI handling
async function main() {
  const args = process.argv.slice(2);
  const options = {};
  
  args.forEach(arg => {
    if (arg.startsWith('--skip-')) {
      const testType = arg.replace('--skip-', '').replace('-', '');
      options[`skip${testType.charAt(0).toUpperCase()}${testType.slice(1)}`] = true;
    }
    if (arg === '--continue-on-failure') {
      options.generateReportOnly = true;
    }
  });
  
  const runner = new TestRunner();
  const success = await runner.run(options);
  
  process.exit(success ? 0 : 1);
}

if (require.main === module) {
  main().catch(error => {
    console.error('Test runner failed:', error);
    process.exit(1);
  });
}

module.exports = TestRunner;
