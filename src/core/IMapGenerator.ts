import { IMap } from './data-structures/interfaces/IMap';
import { Result } from '../types/result';
import { FileError, ValidationError } from '../types/errors';

/**
 * Interface for map generation operations
 */
export interface IMapGenerator {
  /**
   * Generates a validated map from file content
   * @param fileName - The name of the map file to load
   * @returns Result with validated map, or FileError/ValidationError if failed
   */
  generateMap(fileName: string): Promise<Result<IMap, FileError | ValidationError>>;
}
