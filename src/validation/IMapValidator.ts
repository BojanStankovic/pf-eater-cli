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
  validateRules(map: string[][]): boolean;

  /**
   * Validate the path of the map
   * @param map - The map to validate
   * @returns True if the path is valid, false otherwise
   */
  validatePath(map: string[][]): boolean;
}
