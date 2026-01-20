import { existsSync, readdirSync } from 'fs';
import path, { dirname, join, resolve, normalize } from 'path';
import { ENV_CONFIG } from '@/config/env';


// Maximum depth to traverse (safety limit to prevent infinite loops)
  const MAX_TRAVERSAL_DEPTH = ENV_CONFIG.MAX_TRAVERSAL_DEPTH_FOR_FOLDERS;

/**
 * Normalizes and resolves a path to ensure consistent format across platforms.
 * This handles Windows drive roots (C:\) and Unix roots (/) correctly.
 */
function normalizePath(path: string): string {
  return normalize(resolve(path));
}

/**
 * Find the project root directory based on the current file location.
 * Assume the project root contains a 'package.json' file.
 * @param startingDirectory - The directory to start the search from.
 * @returns The project root directory.
 * @throws An error if the project root is not found or the maximum traversal depth is reached.
 */
export function findProjectRoot(startingDirectory: string): string {
  if (startingDirectory === '') {
    return process.cwd();
  }

  let currentDirectory = normalizePath(startingDirectory);
  let depth = 0;

  while (!existsSync(join(currentDirectory, 'package.json'))) {
    if (depth >= MAX_TRAVERSAL_DEPTH) {
      throw new Error(
        `Could not find project root (reached maximum traversal depth of ${MAX_TRAVERSAL_DEPTH})`
      );
    }

    const parentDirectoryOfCurrentDirectory = normalizePath(
      dirname(currentDirectory)
    );

    // If the parent directory of the current directory is the same as the current directory,
    // then we have reached the root directory and there is no package.json file.
    if (parentDirectoryOfCurrentDirectory === currentDirectory) {
      throw new Error('Could not find project root (no package.json found)');
    }

    currentDirectory = parentDirectoryOfCurrentDirectory;
    depth++;
  }

  return currentDirectory;
}

export function getMapFiles(): string[] {
  return readdirSync(path.join(findProjectRoot(process.cwd()), 'maps')).filter(
    (file) => path.extname(file) === '.txt'
  );
}
