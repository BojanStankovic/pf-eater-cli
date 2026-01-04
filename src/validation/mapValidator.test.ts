import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';
import { container } from '../di/container';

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

      expect(validator.validateRules(validMap)).toBe(true);
    });

    it('should return false if map has no start cell', () => {
      const mapWithoutStart = [
        ['-', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
      ];

      expect(validator.validateRules(mapWithoutStart)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 start cells',
      );
    });

    it('should return false if map has multiple start cells', () => {
      const mapWithMultipleStarts = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['@', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      expect(validator.validateRules(mapWithMultipleStarts)).toBe(false);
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

      expect(validator.validateRules(mapWithoutEnd)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 end cells',
      );
    });

    it('should return false if map has multiple end cells', () => {
      const mapWithMultipleEnds = [
        ['@', '-', '-', 'A'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
        ['x', ' ', ' ', ' '],
      ];

      expect(validator.validateRules(mapWithMultipleEnds)).toBe(false);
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

      expect(validator.validateRules(mapWithInvalidChars)).toBe(false);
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

      expect(validator.validateRules(mapWithAllLetters)).toBe(true);
    });

    it('should return false for lowercase letters (not in allowed chars)', () => {
      const mapWithLowercase = [
        ['@', '-', 'a', '-', 'B'],
        ['x', ' ', ' ', ' ', ' '],
      ];

      expect(validator.validateRules(mapWithLowercase)).toBe(false);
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

      expect(validator.validateRules(complexMap)).toBe(true);
    });

    it('should return false when start validation fails even if other rules pass', () => {
      const mapWithNoStart = [
        ['-', '-', '-', 'A'],
        ['x', ' ', ' ', ' '],
      ];

      expect(validator.validateRules(mapWithNoStart)).toBe(false);
    });

    it('should return false when end validation fails even if other rules pass', () => {
      const mapWithNoEnd = [
        ['@', '-', '-', 'A'],
        ['-', ' ', ' ', ' '],
      ];

      expect(validator.validateRules(mapWithNoEnd)).toBe(false);
    });

    it('should return false when character validation fails even if start and end are valid', () => {
      const mapWithInvalidChar = [['@', '-', '&', '-', 'x']];

      expect(validator.validateRules(mapWithInvalidChar)).toBe(false);
    });

    it('should handle empty map', () => {
      const emptyMap: string[][] = [];

      expect(validator.validateRules(emptyMap)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error: Map must have at least 1 start cells',
      );
    });

    it('should handle map with empty rows', () => {
      const mapWithEmptyRows: string[][] = [[], []];

      expect(validator.validateRules(mapWithEmptyRows)).toBe(false);
    });

    it('should validate that CellType enum values work correctly', () => {
      const mapUsingEnums = [
        [CellType.Start, CellType.HorizontalPath, CellType.Intersection],
        [CellType.Empty, CellType.Empty, CellType.VerticalPath],
        [CellType.Empty, CellType.Empty, CellType.End],
      ];

      expect(validator.validateRules(mapUsingEnums)).toBe(true);
    });

    it('should return true for a map with only start, path, and end', () => {
      const minimalMap = [['@', '-', 'x']];

      expect(validator.validateRules(minimalMap)).toBe(true);
    });

    it('should return false for numbers in the map', () => {
      const mapWithNumbers = [['@', '-', '1', '-', 'x']];

      expect(validator.validateRules(mapWithNumbers)).toBe(false);
    });
  });
});
