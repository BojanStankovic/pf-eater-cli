import { IMap } from '../core/data-structures/interfaces/IMap';

/**
 * Interface for map validation
 * Used for dependency injection and testing
 */
export interface IMapValidator {
  /**
   * Validates a map against defined rules
   * @param map - The map to validate
   * @returns True if the map is valid, false otherwise
   */
  validateRules(map: IMap): boolean;
}
