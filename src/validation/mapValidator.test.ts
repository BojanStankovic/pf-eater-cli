import 'reflect-metadata';
import { describe, it, expect, beforeEach } from 'vitest';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';
import { container } from '../di/container';
import { parseMapLines } from '../utils/MapParser';
import { IMap } from '../core/data-structures/interfaces/IMap';

/**
 * Helper function to convert 2D string arrays to IMap objects for testing
 * @param stringArray - 2D array of strings representing the map
 * @returns IMap object
 */
function createMapFromArray(stringArray: string[][]): IMap {
  const lines = stringArray.map((row) => row.join(''));
  return parseMapLines(lines);
}

describe('MapValidator', () => {
  let validator: IMapValidator;

  beforeEach(() => {
    validator = container.resolve<IMapValidator>('IMapValidator');
  });

  describe('validateRules', () => {
    it('should return success for a valid map', () => {
      const validMap = [
        ['@', '-', '-', '-', 'A', '-', '-', '-', '+'],
        [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '|'],
        [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '|'],
        ['x', '-', 'B', '-', '+', ' ', ' ', ' ', '+'],
      ];

      const map = createMapFromArray(validMap);
      const result = validator.validateRules(map);
      expect(result.success).toBe(true);
    });

    it('should return error if map has no start cell', () => {
      const mapWithoutStart = [
        ['-', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
      ];

      const map = createMapFromArray(mapWithoutStart);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Missing start cell (@)');
      }
    });

    it('should return error if map has multiple start cells', () => {
      const mapWithMultipleStarts = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['@', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithMultipleStarts);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Multiple start cells');
      }
    });

    it('should return error if map has no end cell', () => {
      const mapWithoutEnd = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['-', '-', 'B', '-'],
      ];

      const map = createMapFromArray(mapWithoutEnd);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Missing end cell (x)');
      }
    });

    it('should return error if map has multiple end cells', () => {
      const mapWithMultipleEnds = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithMultipleEnds);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Multiple end cells');
      }
    });

    it('should return error if map contains invalid characters', () => {
      const mapWithInvalidChars = [
        ['@', '-', '-', '+'],
        [' ', ' ', ' ', '|'],
        ['x', '-', '!', 'A'],
      ];

      const map = createMapFromArray(mapWithInvalidChars);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Invalid characters');
      }
    });

    it('should return success for a map with all valid uppercase letters', () => {
      const mapWithAllLetters = [
        ['@', '-', 'A', '-', 'B', '-', 'C'],
        [' ', ' ', ' ', ' ', ' ', ' ', 'D'],
        ['x', '-', 'Z', '-', 'Y', '-', '+'],
      ];

      const map = createMapFromArray(mapWithAllLetters);
      const result = validator.validateRules(map);
      expect(result.success).toBe(true);
    });

    it('should return error for lowercase letters (not in allowed chars)', () => {
      const mapWithLowercase = [
        ['@', '-', 'a', '-', 'B'],
        ['x', ' ', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithLowercase);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Invalid characters');
      }
    });

    it('should return success for a map using all allowed path characters', () => {
      const complexMap = [
        ['@', '-', '-', '+'],
        [' ', ' ', ' ', '|'],
        ['+', '-', '-', '+'],
        ['|', ' ', ' ', ' '],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(complexMap);
      const result = validator.validateRules(map);
      expect(result.success).toBe(true);
    });

    it('should return error when start validation fails even if other rules pass', () => {
      const mapWithNoStart = [
        ['-', '-', '-', 'A'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithNoStart);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
    });

    it('should return error when end validation fails even if other rules pass', () => {
      const mapWithNoEnd = [
        ['@', '-', '-', 'A'],
        ['-', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithNoEnd);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
    });

    it('should return error when character validation fails even if start and end are valid', () => {
      const mapWithInvalidChar = [['@', '-', '&', '-', 'x']];

      const map = createMapFromArray(mapWithInvalidChar);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
    });

    it('should handle empty map', () => {
      const emptyMap: string[][] = [];

      const map = createMapFromArray(emptyMap);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details).toContain('Missing start cell (@)');
      }
    });

    it('should handle map with empty rows', () => {
      const mapWithEmptyRows: string[][] = [[], []];

      const map = createMapFromArray(mapWithEmptyRows);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
    });

    it('should validate that CellType enum values work correctly', () => {
      const mapUsingEnums = [
        [CellType.Start, CellType.HorizontalPath, CellType.Intersection],
        [CellType.Empty, CellType.Empty, CellType.VerticalPath],
        [CellType.Empty, CellType.Empty, CellType.End],
      ];

      const map = createMapFromArray(mapUsingEnums);
      const result = validator.validateRules(map);
      expect(result.success).toBe(true);
    });

    it('should return success for a map with only start, path, and end', () => {
      const minimalMap = [['@', '-', 'x']];

      const map = createMapFromArray(minimalMap);
      const result = validator.validateRules(map);
      expect(result.success).toBe(true);
    });

    it('should return error for numbers in the map', () => {
      const mapWithNumbers = [['@', '-', '1', '-', 'x']];

      const map = createMapFromArray(mapWithNumbers);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
    });

    it('should collect all validation errors at once', () => {
      const mapWithMultipleIssues = [
        ['-', '-', '-', '!'],
        ['-', '-', '-', '-'],
      ];

      const map = createMapFromArray(mapWithMultipleIssues);
      const result = validator.validateRules(map);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.details.length).toBeGreaterThan(1);
        expect(result.error.details).toContain('Missing start cell (@)');
        expect(result.error.details).toContain('Missing end cell (x)');
        expect(result.error.details).toContain('Invalid characters');
      }
    });
  });
});
