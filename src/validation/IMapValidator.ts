import { IMap } from '../core/data-structures/interfaces/IMap';
import { Result } from '../core/types/Result';
import { ValidationError } from '../core/types/AppError';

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
  validateRules(map: IMap): Result<true, ValidationError>;
}
