import 'reflect-metadata';
import { describe, it, expect, beforeEach } from 'vitest';
import { DefaultMapGenerator } from './DefaultMapGenerator';
import { DefaultFileLoader } from './DefaultFileLoader';
import { DefaultMapValidator } from '@/validation/DefaultMapValidator';

describe('DefaultMapGenerator Integration', () => {
  let generator: DefaultMapGenerator;

  beforeEach(() => {
    const fileLoader = new DefaultFileLoader();
    const mapValidator = new DefaultMapValidator();
    generator = new DefaultMapGenerator(fileLoader, mapValidator);
  });

  describe('generateMap with valid files', () => {
    it('should load and parse valid_map_01.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_01.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.start).toEqual({ x: 0, y: 0 });
        expect(result.value.end).toBeDefined();
        expect(result.value.height).toBeGreaterThan(0);
        expect(result.value.width).toBeGreaterThan(0);
        expect(result.value.cells.length).toBe(result.value.height);
      }
    });

    it('should load and parse valid_map_02.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_02.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.start).toBeDefined();
        expect(result.value.end).toBeDefined();
      }
    });

    it('should load and parse valid_map_03.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_03.txt');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.cells.length).toBeGreaterThan(0);
      }
    });

    it('should load and parse valid_map_04.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_04.txt');

      expect(result.success).toBe(true);
    });

    it('should load and parse valid_map_05.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_05.txt');

      expect(result.success).toBe(true);
    });

    it('should load and parse valid_map_06.txt correctly', async () => {
      const result = await generator.generateMap('valid_map_06.txt');

      expect(result.success).toBe(true);
    });
  });

  describe('generateMap with invalid files', () => {
    it('should return validation error for invalid_map_01.txt (missing start)', async () => {
      const result = await generator.generateMap('invalid_map_01.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('VALIDATION_ERROR');
      }
    });

    it('should return validation error for invalid_map_02.txt (missing end)', async () => {
      const result = await generator.generateMap('invalid_map_02.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('VALIDATION_ERROR');
      }
    });

    it('should return validation error for invalid_map_03.txt (multiple starts)', async () => {
      const result = await generator.generateMap('invalid_map_03.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('VALIDATION_ERROR');
      }
    });
  });

  describe('generateMap error handling', () => {
    it('should return file not found error for nonexistent file', async () => {
      const result = await generator.generateMap('nonexistent.txt');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('FILE_NOT_FOUND');
      }
    });

    it('should return invalid file type error for non-.txt file', async () => {
      const result = await generator.generateMap('test.json');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('INVALID_FILE_TYPE');
      }
    });
  });
});
