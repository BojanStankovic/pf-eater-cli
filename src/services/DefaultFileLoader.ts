import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import path from 'path';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { injectable } from 'tsyringe';
import { FileLoader } from '../interfaces/FileLoader';
import { findProjectRoot } from '../utils/fileSystemUtils';
import { Result, Ok, Err } from '../types/result';
import {
  FileError,
  createFileNotFoundError,
  createFileEmptyError,
  createInvalidFileTypeError,
} from '../types/errors';

/**
 * Loads files from the file system
 * Single responsibility: file I/O operations only
 */
@injectable()
export class DefaultFileLoader implements FileLoader {
  /**
   * Loads a file from the ./maps directory. The file must be a txt file.
   * This needs to work on Windows, Linux and macOS.
   * @param fileName - The name of the file.
   * @returns Result with file content as string, or FileError if failed.
   */
  async loadFile(fileName: string): Promise<Result<string, FileError>> {
    if (!fileName.endsWith('.txt')) {
      return Err(createInvalidFileTypeError(fileName));
    }

    const projectRoot = findProjectRoot(
      dirname(fileURLToPath(import.meta.url)),
    );
    const filePath = path.join(projectRoot, 'maps', fileName);
    if (!existsSync(filePath)) {
      return Err(createFileNotFoundError(fileName));
    }

    const fileContent = await readFile(filePath, 'utf-8');
    if (fileContent.length === 0) {
      return Err(createFileEmptyError(fileName));
    }

    return Ok(fileContent);
  }
}
