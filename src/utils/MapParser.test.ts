import { describe, it, expect } from 'vitest';
import { parseMapLines } from './MapParser';
import { CellType } from '../types/enums';

describe('parseMapLines', () => {
    it('should parse a valid map with start, end, letters, and paths', () => {
      const lines = [
        '@---A---+',
        '        |',
        'x-B-+   C',
        '    |   |',
        '    +---+',
      ];

      const map = parseMapLines(lines);

      expect(map.width).toBe(9);
      expect(map.height).toBe(5);
      expect(map.start).toEqual({ x: 0, y: 0 });
      expect(map.end).toEqual({ x: 0, y: 2 });
      expect(map.cells.length).toBe(5);
      expect(map.cells[0].length).toBe(9);
    });

    it('should correctly identify letter cells', () => {
      const lines = ['@-A-B-C-x'];

      const map = parseMapLines(lines);

      expect(map.cells[0][2].isLetter).toBe(true); // A
      expect(map.cells[0][2].type).toBe(CellType.LetterA);
      expect(map.cells[0][4].isLetter).toBe(true); // B
      expect(map.cells[0][4].type).toBe(CellType.LetterB);
      expect(map.cells[0][6].isLetter).toBe(true); // C
      expect(map.cells[0][6].type).toBe(CellType.LetterC);
    });

    it('should correctly identify non-letter cells', () => {
      const lines = ['@-+-|x'];

      const map = parseMapLines(lines);

      expect(map.cells[0][0].isLetter).toBe(false); // @
      expect(map.cells[0][1].isLetter).toBe(false); // -
      expect(map.cells[0][2].isLetter).toBe(false); // +
      expect(map.cells[0][3].isLetter).toBe(false); // -
      expect(map.cells[0][4].isLetter).toBe(false); // |
      expect(map.cells[0][5].isLetter).toBe(false); // x
    });

    it('should set correct coordinates for all cells', () => {
      const lines = ['@--', '|  ', 'x  '];

      const map = parseMapLines(lines);

      expect(map.cells[0][0].coord).toEqual({ x: 0, y: 0 });
      expect(map.cells[0][1].coord).toEqual({ x: 1, y: 0 });
      expect(map.cells[0][2].coord).toEqual({ x: 2, y: 0 });
      expect(map.cells[1][0].coord).toEqual({ x: 0, y: 1 });
      expect(map.cells[2][0].coord).toEqual({ x: 0, y: 2 });
    });

    it('should find start coordinate', () => {
      const lines = ['---', '-@-', '---'];

      const map = parseMapLines(lines);

      expect(map.start).toEqual({ x: 1, y: 1 });
    });

    it('should find end coordinate', () => {
      const lines = ['---', '---', '--x'];

      const map = parseMapLines(lines);

      expect(map.end).toEqual({ x: 2, y: 2 });
    });

    it('should handle empty map', () => {
      const lines: string[] = [];

      const map = parseMapLines(lines);

      expect(map.width).toBe(0);
      expect(map.height).toBe(0);
      expect(map.cells).toEqual([]);
      expect(map.start).toEqual({ x: -1, y: -1 });
      expect(map.end).toEqual({ x: -1, y: -1 });
    });

    it('should handle map with empty rows', () => {
      const lines = ['', ''];

      const map = parseMapLines(lines);

      expect(map.width).toBe(0);
      expect(map.height).toBe(2);
      expect(map.cells.length).toBe(2);
      expect(map.cells[0]).toEqual([]);
      expect(map.cells[1]).toEqual([]);
    });

    it('should handle jagged arrays (lines with different lengths)', () => {
      const lines = ['@---', 'x'];

      const map = parseMapLines(lines);

      expect(map.width).toBe(4);
      expect(map.height).toBe(2);
      expect(map.cells[0].length).toBe(4);
      expect(map.cells[1].length).toBe(1);
      expect(map.start).toEqual({ x: 0, y: 0 });
      expect(map.end).toEqual({ x: 0, y: 1 });
    });

    it('should handle map without start cell', () => {
      const lines = ['---', '-x-'];

      const map = parseMapLines(lines);

      expect(map.start).toEqual({ x: -1, y: -1 });
      expect(map.end).toEqual({ x: 1, y: 1 });
    });

    it('should handle map without end cell', () => {
      const lines = ['@--', '---'];

      const map = parseMapLines(lines);

      expect(map.start).toEqual({ x: 0, y: 0 });
      expect(map.end).toEqual({ x: -1, y: -1 });
    });

    it('should set isVisited to false for all cells', () => {
      const lines = ['@-A-x'];

      const map = parseMapLines(lines);

      map.cells[0].forEach((cell) => {
        expect(cell.isVisited).toBe(false);
      });
    });

    it('should correctly parse all cell types', () => {
      const lines = ['@ -|+x'];

      const map = parseMapLines(lines);

      expect(map.cells[0][0].type).toBe(CellType.Start);
      expect(map.cells[0][1].type).toBe(CellType.Empty);
      expect(map.cells[0][2].type).toBe(CellType.HorizontalPath);
      expect(map.cells[0][3].type).toBe(CellType.VerticalPath);
      expect(map.cells[0][4].type).toBe(CellType.Intersection);
      expect(map.cells[0][5].type).toBe(CellType.End);
    });

    it('should handle map with all uppercase letters', () => {
      const lines = ['@ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

      const map = parseMapLines(lines);

      for (let i = 1; i < 27; i++) {
        expect(map.cells[0][i].isLetter).toBe(true);
      }
    });

    it('should calculate width as the longest line length', () => {
      const lines = ['@', '----', '--'];

      const map = parseMapLines(lines);

      expect(map.width).toBe(4);
    });
});
