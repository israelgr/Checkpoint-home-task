// Set up test environment variables
process.env.NODE_ENV = 'test';
process.env.ABUSEIPDB_API_KEY = 'test-abuseipdb-key';
process.env.IPQUALITYSCORE_API_KEY = 'test-ipqs-key';
process.env.PORT = '3001';

// Increase timeout for async tests
jest.setTimeout(10000);
