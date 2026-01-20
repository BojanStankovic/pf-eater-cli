import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env file
config({ path: resolve(process.cwd(), '.env') });

/**
 * Parse an environment variable as an integer with a default fallback.
 * @param key - The environment variable key
 * @param defaultValue - The default value if the environment variable is not set or invalid
 * @returns The parsed integer value or the default value
 */
function getEnvAsInt(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Application configuration loaded from environment variables.
 * Provides type-safe access to configuration values with sensible defaults.
 */
export const ENV_CONFIG = {
  /**
   * Delay in milliseconds between render frames during simulation.
   * Default: 100ms
   */
  RENDER_DELAY_MS: getEnvAsInt('RENDER_DELAY_MS', 100),

  /**
   * Maximum depth to traverse when searching for project root.
   * Default: 10
   */
  MAX_TRAVERSAL_DEPTH_FOR_FOLDERS: getEnvAsInt('MAX_TRAVERSAL_DEPTH', 10),
} as const;
