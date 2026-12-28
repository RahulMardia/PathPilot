import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env regardless of which directory the server is started from.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const REQUIRED_ENV_VARS = ['MONGODB_URI', 'JWT_SECRET'];

function loadEnv() {
  const missing = REQUIRED_ENV_VARS.filter((name) => !process.env[name]?.trim());

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Check backend/.env.`
    );
  }

  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number(process.env.PORT || 5000);
  const trustProxy = Number(process.env.TRUST_PROXY || 0);

  return {
    NODE_ENV: nodeEnv,
    isProduction: nodeEnv === 'production',
    PORT: Number.isFinite(port) && port > 0 ? port : 5000,
    MONGODB_URI: process.env.MONGODB_URI.trim(),
    JWT_SECRET: process.env.JWT_SECRET.trim(),
    CLIENT_ORIGIN: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').trim(),
    TRUST_PROXY: Number.isFinite(trustProxy) && trustProxy >= 0 ? trustProxy : 0,
  };
}

export const env = loadEnv();
