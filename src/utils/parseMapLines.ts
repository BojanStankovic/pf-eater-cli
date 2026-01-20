import { type SimulationMap, type Cell } from '@/interfaces/domain';
import { CellType } from '@/types/enums';

/**
 * Parses a string array (lines of text) into an IMap structure
 * @param lines - Array of strings representing map rows
 * @returns IMap object with populated cells, coordinates, start, and end
 */
export function parseMapLines(lines: string[]): SimulationMap {
  const map: SimulationMap = {
    // Width is the length of the longest line
    width: lines.length > 0 ? Math.max(...lines.map((line) => line.length)) : 0,
    height: lines.length,
    cells: lines.map((line) =>
      line.split('').map(
        (char) =>
          ({
            coord: { x: -1, y: -1 },
            type: char as CellType,
            isLetter: (/[A-Z]/.exec(char)) !== null,
            isVisited: false,
          }) as Cell,
      ),
    ),
    start: { x: -1, y: -1 },
    end: { x: -1, y: -1 },
  };

  // Update the coordinates of the cells
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      // If the cell does not exist, skip it
      if (!map.cells[y][x]) {
        continue;
      }

      map.cells[y][x].coord = { x, y };

      if (map.cells[y][x].type === CellType.Start) {
        map.start = { x, y };
      }

      if (map.cells[y][x].type === CellType.End) {
        map.end = { x, y };
      }
    }
  }

  return map;
}
