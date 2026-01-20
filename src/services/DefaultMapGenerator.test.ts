import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DefaultMapGenerator } from './DefaultMapGenerator';
import { type FileLoader } from '@/interfaces/FileLoader';
import { type MapValidator } from '@/interfaces/MapValidator';
import { Ok, Err } from '@/types/result';
import {
  createFileNotFoundError,
  createValidationError,
} from '@/types/errors';

describe('DefaultMapGenerator', () => {
  let generator: DefaultMapGenerator;
  let mockFileLoader: FileLoader;
  let mockMapValidator: MapValidator;

  beforeEach(() => {
    mockFileLoader = {
      loadFile: vi.fn(),
    };

    mockMapValidator = {
      validateRules: vi.fn(),
    };

    generator = new DefaultMapGenerator(mockFileLoader, mockMapValidator);
  });

  describe('generateMap', () => {
    it('should return error when file loading fails', async () => {
      const fileError = createFileNotFoundError('nonexistent.txt');
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(Err(fileError));

      const result = await generator.generateMap('nonexistent.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe(fileError);
      }
      expect(mockMapValidator.validateRules).not.toHaveBeenCalled();
    });

    it('should return error when map validation fails', async () => {
      const fileContent = '@---A\nx';
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(Ok(fileContent));

      const validationError = createValidationError(['Missing end cell (x)']);
      vi.mocked(mockMapValidator.validateRules).mockReturnValue(
        Err(validationError),
      );

      const result = await generator.generateMap('invalid.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe(validationError);
      }
    });

    it('should return map when file loading and validation succeed', async () => {
      const fileContent = '@-x';
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(Ok(fileContent));
      vi.mocked(mockMapValidator.validateRules).mockReturnValue(
        Ok(undefined as never),
      );

      const result = await generator.generateMap('valid.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.start).toEqual({ x: 0, y: 0 });
        expect(result.value.end).toEqual({ x: 2, y: 0 });
      }
    });

    it('should sanitize CRLF to LF in file content', async () => {
      const fileContentWithCRLF = '@-A\r\n|\r\nx';
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(
        Ok(fileContentWithCRLF),
      );
      vi.mocked(mockMapValidator.validateRules).mockReturnValue(
        Ok(undefined as never),
      );

      const result = await generator.generateMap('crlf.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.height).toBe(3);
        expect(result.value.cells.length).toBe(3);
      }
    });

    it('should pass parsed map to validator', async () => {
      const fileContent = '@-A-x';
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(Ok(fileContent));
      vi.mocked(mockMapValidator.validateRules).mockReturnValue(
        Ok(undefined as never),
      );

      await generator.generateMap('test.txt');

      expect(mockMapValidator.validateRules).toHaveBeenCalledWith(
        expect.objectContaining({
          width: 5,
          height: 1,
          start: { x: 0, y: 0 },
          end: { x: 4, y: 0 },
        }),
      );
    });

    it('should call fileLoader with correct filename', async () => {
      vi.mocked(mockFileLoader.loadFile).mockResolvedValue(
        Err(createFileNotFoundError('mymap.txt')),
      );

      await generator.generateMap('mymap.txt');

      expect(mockFileLoader.loadFile).toHaveBeenCalledWith('mymap.txt');
    });
  });
});
