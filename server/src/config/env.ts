import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  ABUSEIPDB_API_KEY: z.string().min(1, 'AbuseIPDB API key is required'),
  IPQUALITYSCORE_API_KEY: z.string().min(1, 'IPQualityScore API key is required'),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error('Environment validation failed:');
  console.error(parseResult.error.format());
  process.exit(1);
}

export const config = {
  nodeEnv: parseResult.data.NODE_ENV,
  port: parseResult.data.PORT,
  abuseipdb: {
    apiKey: parseResult.data.ABUSEIPDB_API_KEY,
    baseUrl: 'https://api.abuseipdb.com/api/v2',
  },
  ipqualityscore: {
    apiKey: parseResult.data.IPQUALITYSCORE_API_KEY,
    baseUrl: 'https://ipqualityscore.com/api/json/ip',
  },
} as const;
