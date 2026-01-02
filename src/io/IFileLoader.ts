/**
 * Interface for file loading operations
 * Used for dependency injection and testing
 */
export interface IFileLoader {
  /**
   * Loads a file from the ./maps directory
   * @param fileName - The name of the file
   * @returns The file content as a jagged array of characters
   */
  loadFile(fileName: string): Promise<string[][]>;
}
