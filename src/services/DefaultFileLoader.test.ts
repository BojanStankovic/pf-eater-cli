import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DefaultFileLoader } from './DefaultFileLoader';

vi.mock('fs', () => ({
  existsSync: vi.fn(),
}));

vi.mock('fs/promises', () => ({
  readFile: vi.fn(),
}));

vi.mock('@/utils/fileSystemUtils', () => ({
  findProjectRoot: vi.fn(() => '/project'),
}));

import { existsSync } from 'fs';
import { readFile } from 'fs/promises';

describe('DefaultFileLoader', () => {
  let loader: DefaultFileLoader;
  let mockExistsSync: ReturnType<typeof vi.mocked<typeof existsSync>>;
  let mockReadFile: ReturnType<typeof vi.mocked<typeof readFile>>;

  beforeEach(() => {
    loader = new DefaultFileLoader();
    mockExistsSync = vi.mocked(existsSync);
    mockReadFile = vi.mocked(readFile);
    vi.clearAllMocks();
  });

  describe('loadFile', () => {
    it('should return error for non-.txt file', async () => {
      const result = await loader.loadFile('test.json');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('INVALID_FILE_TYPE');
        expect(result.error.fileName).toBe('test.json');
      }
    });

    it('should return error for file without extension', async () => {
      const result = await loader.loadFile('noextension');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('INVALID_FILE_TYPE');
      }
    });

    it('should return error when file does not exist', async () => {
      mockExistsSync.mockReturnValue(false);

      const result = await loader.loadFile('nonexistent.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('FILE_NOT_FOUND');
        expect(result.error.fileName).toBe('nonexistent.txt');
      }
    });

    it('should return error when file is empty', async () => {
      mockExistsSync.mockReturnValue(true);
      mockReadFile.mockResolvedValue('');

      const result = await loader.loadFile('empty.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('FILE_EMPTY');
        expect(result.error.fileName).toBe('empty.txt');
      }
    });

    it('should return file content when file exists and is not empty', async () => {
      const fileContent = '@---A---+\n        |\nx-B-+   C';
      mockExistsSync.mockReturnValue(true);
      mockReadFile.mockResolvedValue(fileContent);

      const result = await loader.loadFile('valid_map.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toBe(fileContent);
      }
    });

    it('should read file with utf-8 encoding', async () => {
      mockExistsSync.mockReturnValue(true);
      mockReadFile.mockResolvedValue('content');

      await loader.loadFile('test.txt');

      expect(mockReadFile).toHaveBeenCalledWith(
        expect.stringContaining('test.txt'),
        'utf-8',
      );
    });
  });
});
