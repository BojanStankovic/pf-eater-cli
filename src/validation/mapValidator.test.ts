import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';
import { container } from '../di/container';
import { parseMapLines } from '../utils/mapParser';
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
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    validator = container.resolve<IMapValidator>('IMapValidator');
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('validateRules', () => {
    it('should return true for a valid map', () => {
      const validMap = [
        ['@', '-', '-', '-', 'A', '-', '-', '-', '+'],
        [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '|'],
        [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', '|'],
        ['x', '-', 'B', '-', '+', ' ', ' ', ' ', '+'],
      ];

      const map = createMapFromArray(validMap);
      expect(validator.validateRules(map)).toBe(true);
    });

    it('should return false if map has no start cell', () => {
      const mapWithoutStart = [
        ['-', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
      ];

      const map = createMapFromArray(mapWithoutStart);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 start cell(s)',
      );
    });

    it('should return false if map has multiple start cells', () => {
      const mapWithMultipleStarts = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['@', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithMultipleStarts);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map can have 1 start cell(s)',
      );
    });

    it('should return false if map has no end cell', () => {
      const mapWithoutEnd = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['-', '-', 'B', '-'],
      ];

      const map = createMapFromArray(mapWithoutEnd);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 end cell(s)',
      );
    });

    it('should return false if map has multiple end cells', () => {
      const mapWithMultipleEnds = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithMultipleEnds);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map can have 1 end cell(s)',
      );
    });

    it('should return false if map contains invalid characters', () => {
      const mapWithInvalidChars = [
        ['@', '-', '-', '+'],
        [' ', ' ', ' ', '|'],
        ['x', '-', '!', 'A'],
      ];

      const map = createMapFromArray(mapWithInvalidChars);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map contains invalid characters',
      );
    });

    it('should return true for a map with all valid uppercase letters', () => {
      const mapWithAllLetters = [
        ['@', '-', 'A', '-', 'B', '-', 'C'],
        [' ', ' ', ' ', ' ', ' ', ' ', 'D'],
        ['x', '-', 'Z', '-', 'Y', '-', '+'],
      ];

      const map = createMapFromArray(mapWithAllLetters);
      expect(validator.validateRules(map)).toBe(true);
    });

    it('should return false for lowercase letters (not in allowed chars)', () => {
      const mapWithLowercase = [
        ['@', '-', 'a', '-', 'B'],
        ['x', ' ', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithLowercase);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map contains invalid characters',
      );
    });

    // TODO: add test for when the map is invalid because of the path (i.e. the path is not connected to the start and end)

    it('should return true for a map using all allowed path characters', () => {
      const complexMap = [
        ['@', '-', '-', '+'],
        [' ', ' ', ' ', '|'],
        ['+', '-', '-', '+'],
        ['|', ' ', ' ', ' '],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(complexMap);
      expect(validator.validateRules(map)).toBe(true);
    });

    it('should return false when start validation fails even if other rules pass', () => {
      const mapWithNoStart = [
        ['-', '-', '-', 'A'],
        ['x', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithNoStart);
      expect(validator.validateRules(map)).toBe(false);
    });

    it('should return false when end validation fails even if other rules pass', () => {
      const mapWithNoEnd = [
        ['@', '-', '-', 'A'],
        ['-', ' ', ' ', ' '],
      ];

      const map = createMapFromArray(mapWithNoEnd);
      expect(validator.validateRules(map)).toBe(false);
    });

    it('should return false when character validation fails even if start and end are valid', () => {
      const mapWithInvalidChar = [['@', '-', '&', '-', 'x']];

      const map = createMapFromArray(mapWithInvalidChar);
      expect(validator.validateRules(map)).toBe(false);
    });

    it('should handle empty map', () => {
      const emptyMap: string[][] = [];

      const map = createMapFromArray(emptyMap);
      expect(validator.validateRules(map)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 start cell(s)',
      );
    });

    it('should handle map with empty rows', () => {
      const mapWithEmptyRows: string[][] = [[], []];

      const map = createMapFromArray(mapWithEmptyRows);
      expect(validator.validateRules(map)).toBe(false);
    });

    it('should validate that CellType enum values work correctly', () => {
      const mapUsingEnums = [
        [CellType.Start, CellType.HorizontalPath, CellType.Intersection],
        [CellType.Empty, CellType.Empty, CellType.VerticalPath],
        [CellType.Empty, CellType.Empty, CellType.End],
      ];

      const map = createMapFromArray(mapUsingEnums);
      expect(validator.validateRules(map)).toBe(true);
    });

    it('should return true for a map with only start, path, and end', () => {
      const minimalMap = [['@', '-', 'x']];

      const map = createMapFromArray(minimalMap);
      expect(validator.validateRules(map)).toBe(true);
    });

    it('should return false for numbers in the map', () => {
      const mapWithNumbers = [['@', '-', '1', '-', 'x']];

      const map = createMapFromArray(mapWithNumbers);
      expect(validator.validateRules(map)).toBe(false);
    });
  });
});
