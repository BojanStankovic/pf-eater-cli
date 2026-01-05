import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import path from 'path';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { injectable } from 'tsyringe';
import { IFileLoader } from './IFileLoader';
import { findProjectRoot } from '../utils/fileSystemUtils';

/**
 * Loads files from the file system
 * Single responsibility: file I/O operations only
 */
@injectable()
export class FileLoader implements IFileLoader {
  /**
   * Loads a file from the ./maps directory. The file must be a txt file.
   * This needs to work on Windows, Linux and macOS.
   * @param fileName - The name of the file.
   * @returns The file content as a string.
   */
  async loadFile(fileName: string): Promise<string> {
    if (!fileName.endsWith('.txt')) {
      throw new Error('File must be a text file');
    }

    const projectRoot = findProjectRoot(
      dirname(fileURLToPath(import.meta.url)),
    );
    const filePath = path.join(projectRoot, 'maps', fileName);
    if (!existsSync(filePath)) {
      throw new Error(
        `File ${fileName} does not exist in {project-root}/maps/ directory`,
      );
    }

    const fileContent = await readFile(filePath, 'utf-8');
    if (fileContent.length === 0) {
      throw new Error(`File ${fileName} is empty`);
    }

    return fileContent;
  }
}
