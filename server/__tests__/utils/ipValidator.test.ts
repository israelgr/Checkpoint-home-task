import { validateIP } from '../../src/utils/ipValidator';

describe('IP Validator', () => {
  describe('Valid IPv4 addresses', () => {
    test.each(['8.8.8.8', '1.1.1.1', '203.0.113.50', '198.51.100.14'])(
      'should validate %s as valid IPv4',
      (ip) => {
        const result = validateIP(ip);
        expect(result.isValid).toBe(true);
        expect(result.version).toBe(4);
        expect(result.error).toBeUndefined();
      }
    );
  });

  describe('Valid IPv6 addresses', () => {
    test.each([
      '2001:4860:4860::8888',
      '2606:4700:4700::1111',
      '2001:db8:85a3::8a2e:370:7334',
    ])('should validate %s as valid IPv6', (ip) => {
      const result = validateIP(ip);
      expect(result.isValid).toBe(true);
      expect(result.version).toBe(6);
      expect(result.error).toBeUndefined();
    });
  });

  describe('Invalid IP addresses', () => {
    test('should reject empty string', () => {
      const result = validateIP('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('IP address is required');
    });

    test('should reject null/undefined', () => {
      const result = validateIP(null as unknown as string);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('IP address is required');
    });

    test('should reject invalid format', () => {
      const result = validateIP('invalid');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid IP address format');
    });

    test('should reject IP with out-of-range octets', () => {
      const result = validateIP('256.256.256.256');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid IP address format');
    });
  });

  describe('Private IP addresses', () => {
    test.each([
      ['10.0.0.1', '10.x.x.x range'],
      ['172.16.0.1', '172.16.x.x range'],
      ['192.168.1.1', '192.168.x.x range'],
      ['127.0.0.1', 'loopback'],
    ])('should reject private IPv4 %s (%s)', (ip) => {
      const result = validateIP(ip);
      expect(result.isValid).toBe(false);
      expect(result.version).toBe(4);
      expect(result.error).toContain('Private IP');
    });

    test.each([
      ['::1', 'loopback'],
      ['fe80::1', 'link-local'],
      ['fc00::1', 'unique local'],
    ])('should reject private IPv6 %s (%s)', (ip) => {
      const result = validateIP(ip);
      expect(result.isValid).toBe(false);
      expect(result.version).toBe(6);
      expect(result.error).toContain('Private IP');
    });
  });

  describe('Edge cases', () => {
    test('should trim whitespace', () => {
      const result = validateIP('  8.8.8.8  ');
      expect(result.isValid).toBe(true);
      expect(result.version).toBe(4);
    });
  });
});
