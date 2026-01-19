import { SimulationMap } from '../types/domain';
import { Result } from '../types/result';
import { ValidationError } from '../types/errors';

/**
 * Interface for map validation
 * Used for dependency injection and testing
 */
export interface IMapValidator {
  /**
   * Validates a map against defined rules
   * @param map - The map to validate
   * @returns Result with true if valid, or ValidationError with details if invalid
   */
  validateRules(map: SimulationMap): Result<true, ValidationError>;
}
