import { type SimulationMap } from './domain';
import { type Result } from '@/types/result';
import { type ValidationError } from '@/types/errors';

/**
 * Interface for map validation
 * Used for dependency injection and testing
 */
export interface MapValidator {
  /**
   * Validates a map against defined rules
   * @param map - The map to validate
   * @returns Result with true if valid, or ValidationError with details if invalid
   */
  validateRules(map: SimulationMap): Result<true, ValidationError>;
}
