import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import path, { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { injectable, inject } from 'tsyringe';
import { IFileLoader } from './IFileLoader';
import { IMapValidator } from '../validation/IMapValidator';

@injectable()
export class FileLoader implements IFileLoader {
  constructor(
    @inject('IMapValidator') private readonly mapValidator: IMapValidator,
  ) {}
  /**
   * Loads a file from the ./maps directory. The file must be a text file.
   * This needs to work on Windows, Linux and macOS.
   * @param fileName - The name of the file.
   * @returns The file content as a jagged array of characters.
   */
  async loadFile(fileName: string): Promise<string[][]> {
    if (!fileName.endsWith('.txt')) {
      throw new Error('File must be a text file');
    }

    const projectRoot = this.findProjectRoot(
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

    const sanitizedContent = fileContent.replace(/\r\n/g, '\n');
    const lines = sanitizedContent.split('\n');

    // TODO: this class should be handling the loading of the file, not creating the map logic!
    // Loaded map
    const map = lines.map((line) =>
      line.split('').map((char) => char as string),
    );

    if (!this.mapValidator.validateRules(map)) {
      throw new Error(`File ${fileName} is not a valid map`);
    }

    return map;
  }

  // Resolve the /maps directory relative to the project root, regardless of current file location.
  // Assume the project root contains a 'maps' directory and a package.json file.
  // Find the project root by traversing upwards until we find package.json
  private findProjectRoot(currentDir: string): string {
    let dir = currentDir;
    while (!existsSync(join(dir, 'package.json'))) {
      const parent = dirname(dir);
      if (parent === dir) {
        throw new Error('Could not find project root (no package.json found)');
      }
      dir = parent;
    }
    return dir;
  }
}
