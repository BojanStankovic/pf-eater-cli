import { describe, it, expect, beforeEach, vi } from 'vitest';
import { existsSync } from 'fs';
import { join, resolve, sep } from 'path';
import { findProjectRoot } from './fileSystemUtils';

// Mock the fs module to avoid actual file system access
vi.mock('fs', () => ({
  existsSync: vi.fn(),
}));

describe('fileSystemUtils', () => {
  let mockExistsSync: ReturnType<typeof vi.mocked<typeof existsSync>>;

  beforeEach(() => {
    mockExistsSync = vi.mocked(existsSync);
    vi.clearAllMocks();
  });

  describe('findProjectRoot', () => {
    it('should return the starting directory if package.json exists there', () => {
      const startingDir = join(sep, 'project', 'src', 'utils');
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot(startingDir);

      expect(result).toBe(resolve(startingDir));
      expect(mockExistsSync).toHaveBeenCalledWith(
        join(resolve(startingDir), 'package.json'),
      );
    });

    it('should traverse up to find package.json in parent directory', () => {
      const startingDir = join(sep, 'project', 'src', 'utils');
      mockExistsSync
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true);

      const result = findProjectRoot(startingDir);

      expect(result).toBe(resolve(join(sep, 'project')));
      expect(mockExistsSync).toHaveBeenCalledTimes(3);
    });

    it('should handle relative paths by resolving them to absolute paths', () => {
      const relativePath = join('.', 'src', 'utils');
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot(relativePath);

      expect(result).toBe(resolve(relativePath));
      expect(result).toMatch(/^([/\\]|[a-zA-Z]:[/\\])/);
    });

    it('should handle current directory path', () => {
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot('.');

      expect(result).toBe(resolve('.'));
      expect(result).not.toBe('.');
    });

    it('should handle parent directory path', () => {
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot('..');

      expect(result).toBe(resolve('..'));
      expect(result).not.toBe('..');
    });

    it('should normalize paths with trailing separators', () => {
      const startingDir = join(sep, 'project', 'src', 'utils') + sep;
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot(startingDir);

      expect(result).toBe(resolve(startingDir));
    });

    it('should throw error when package.json is not found at filesystem root', () => {
      const startingDir = join(sep, 'some', 'path');
      mockExistsSync.mockReturnValue(false);

      expect(() => findProjectRoot(startingDir)).toThrow(
        'Could not find project root (no package.json found)',
      );
    });

    it('should throw error when maximum traversal depth is reached', () => {
      const deepPath = join(sep, ...Array(15).fill('nested'));
      mockExistsSync.mockReturnValue(false);

      expect(() => findProjectRoot(deepPath)).toThrow(
        'Could not find project root (reached maximum traversal depth of 10)',
      );
    });

    it('should handle empty string by resolving to current directory', () => {
      mockExistsSync.mockReturnValue(true);

      const result = findProjectRoot('');

      expect(result).toBe(resolve(''));
    });
  });
});
