import { IMap } from './data-structures/interfaces/IMap';

/**
 * Interface for map generation operations
 */
export interface IMapGenerator {
  /**
   * Generates a validated map from file content
   * @param fileName - The name of the map file to load
   * @returns The validated map as a jagged array of characters
   * @throws Error if the map is invalid
   */
  generateMap(fileName: string): Promise<IMap>;
}
