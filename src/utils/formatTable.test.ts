import { describe, it, expect } from 'vitest';
import { formatTable, type TableRow } from '@/utils/formatTable';

describe('TableFormatter', () => {
  describe('formatTable', () => {
    it('should format a simple table with headers and rows', () => {
      const rows: TableRow[] = [
        { Name: 'foo', Value: 'bar' },
        { Name: 'baz', Value: 'qux' },
      ];

      const result = formatTable(
        [{ header: 'Name' }, { header: 'Value' }],
        rows,
      );
      const lines = result.split('\n');

      expect(lines[0]).toBe('┌──────┬───────┐');
      expect(lines[1]).toBe('│ Name │ Value │');
      expect(lines[2]).toBe('├──────┼───────┤');
      expect(lines[3]).toBe('│ foo  │ bar   │');
      expect(lines[4]).toBe('│ baz  │ qux   │');
      expect(lines[5]).toBe('└──────┴───────┘');
    });

    it('should auto-size columns based on content', () => {
      const rows: TableRow[] = [{ A: 'longervalue', B: 'x' }];

      const result = formatTable([{ header: 'A' }, { header: 'B' }], rows);
      const lines = result.split('\n');

      // Header row should have column widths expanded to fit content
      expect(lines[1]).toContain('A');
      // Data row should contain the long value
      expect(lines[3]).toContain('longervalue');
    });

    it('should handle empty rows', () => {
      const rows: TableRow[] = [];

      const result = formatTable(
        [{ header: 'Col1' }, { header: 'Col2' }],
        rows,
      );
      const lines = result.split('\n');

      expect(lines.length).toBe(4);
      expect(lines[0]).toBe('┌──────┬──────┐');
      expect(lines[1]).toBe('│ Col1 │ Col2 │');
      expect(lines[2]).toBe('├──────┼──────┤');
      expect(lines[3]).toBe('└──────┴──────┘');
    });

    it('should handle missing values in rows', () => {
      const rows: TableRow[] = [{ Name: 'test' }];

      const result = formatTable(
        [{ header: 'Name' }, { header: 'Value' }],
        rows,
      );
      const lines = result.split('\n');

      expect(lines[3]).toBe('│ test │       │');
    });

    it('should respect predefined column widths', () => {
      const rows: TableRow[] = [{ A: 'x', B: 'y' }];

      const result = formatTable(
        [
          { header: 'A', width: 10 },
          { header: 'B', width: 15 },
        ],
        rows,
      );
      const lines = result.split('\n');

      expect(lines[0]).toBe('┌────────────┬─────────────────┐');
    });

    it('should expand columns beyond predefined width if content is longer', () => {
      const rows: TableRow[] = [{ A: 'verylongvalue', B: 'short' }];

      const result = formatTable(
        [{ header: 'A', width: 3 }, { header: 'B' }],
        rows,
      );
      const lines = result.split('\n');

      expect(lines[3]).toContain('verylongvalue');
    });

    it('should handle three columns correctly', () => {
      const rows: TableRow[] = [
        { Map: 'map1.txt', Letters: 'ABC', Path: '@-A-B-C-x' },
        { Map: 'map2.txt', Letters: 'XYZ', Path: '@-X-Y-Z-x' },
      ];

      const result = formatTable(
        [{ header: 'Map' }, { header: 'Letters' }, { header: 'Path' }],
        rows,
      );
      const lines = result.split('\n');

      expect(lines.length).toBe(6);
      expect(lines[1]).toContain('Map');
      expect(lines[1]).toContain('Letters');
      expect(lines[1]).toContain('Path');
      expect(lines[3]).toContain('map1.txt');
      expect(lines[3]).toContain('ABC');
      expect(lines[4]).toContain('map2.txt');
    });
  });
});
