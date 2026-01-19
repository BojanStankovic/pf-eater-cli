import { describe, it, expect } from 'vitest';
import { TableFormatter, TableRow } from '../utils/TableFormatter';

describe('TableFormatter', () => {
  describe('format', () => {
    it('should format a simple table with headers and rows', () => {
      const formatter = new TableFormatter([
        { header: 'Name' },
        { header: 'Value' },
      ]);

      const rows: TableRow[] = [
        { Name: 'foo', Value: 'bar' },
        { Name: 'baz', Value: 'qux' },
      ];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      expect(lines[0]).toBe('┌──────┬───────┐');
      expect(lines[1]).toBe('│ Name │ Value │');
      expect(lines[2]).toBe('├──────┼───────┤');
      expect(lines[3]).toBe('│ foo  │ bar   │');
      expect(lines[4]).toBe('│ baz  │ qux   │');
      expect(lines[5]).toBe('└──────┴───────┘');
    });

    it('should auto-size columns based on content', () => {
      const formatter = new TableFormatter([
        { header: 'A' },
        { header: 'B' },
      ]);

      const rows: TableRow[] = [{ A: 'longervalue', B: 'x' }];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      // Header row should have column widths expanded to fit content
      expect(lines[1]).toContain('A');
      // Data row should contain the long value
      expect(lines[3]).toContain('longervalue');
    });

    it('should handle empty rows', () => {
      const formatter = new TableFormatter([
        { header: 'Col1' },
        { header: 'Col2' },
      ]);

      const rows: TableRow[] = [];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      expect(lines.length).toBe(4);
      expect(lines[0]).toBe('┌──────┬──────┐');
      expect(lines[1]).toBe('│ Col1 │ Col2 │');
      expect(lines[2]).toBe('├──────┼──────┤');
      expect(lines[3]).toBe('└──────┴──────┘');
    });

    it('should handle missing values in rows', () => {
      const formatter = new TableFormatter([
        { header: 'Name' },
        { header: 'Value' },
      ]);

      const rows: TableRow[] = [{ Name: 'test' }];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      expect(lines[3]).toBe('│ test │       │');
    });

    it('should respect predefined column widths', () => {
      const formatter = new TableFormatter([
        { header: 'A', width: 10 },
        { header: 'B', width: 15 },
      ]);

      const rows: TableRow[] = [{ A: 'x', B: 'y' }];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      expect(lines[0]).toBe('┌────────────┬─────────────────┐');
    });

    it('should expand columns beyond predefined width if content is longer', () => {
      const formatter = new TableFormatter([
        { header: 'A', width: 3 },
        { header: 'B' },
      ]);

      const rows: TableRow[] = [{ A: 'verylongvalue', B: 'short' }];

      const result = formatter.format(rows);
      const lines = result.split('\n');

      expect(lines[3]).toContain('verylongvalue');
    });

    it('should handle three columns correctly', () => {
      const formatter = new TableFormatter([
        { header: 'Map' },
        { header: 'Letters' },
        { header: 'Path' },
      ]);

      const rows: TableRow[] = [
        { Map: 'map1.txt', Letters: 'ABC', Path: '@-A-B-C-x' },
        { Map: 'map2.txt', Letters: 'XYZ', Path: '@-X-Y-Z-x' },
      ];

      const result = formatter.format(rows);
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
