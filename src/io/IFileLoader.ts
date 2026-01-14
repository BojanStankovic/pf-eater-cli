import { Result } from '../core/types/Result';
import { FileError } from '../core/types/AppError';

/**
 * Interface for file loading operations
 * Used for dependency injection and testing
 */
export interface IFileLoader {
  /**
   * Loads a file from the ./maps directory
   * @param fileName - The name of the file
   * @returns Result with file content as string, or FileError if failed
   */
  loadFile(fileName: string): Promise<Result<string, FileError>>;
}
