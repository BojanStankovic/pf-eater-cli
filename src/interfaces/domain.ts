import type { CellType } from '@/types/enums';

export interface Coordinate {
  x: number;
  y: number;
}

export interface Cell {
  coord: Coordinate;
  type: CellType;
  isLetter: boolean;
  isVisited: boolean;
}

export interface SimulationMap {
  width: number;
  height: number;
  cells: Cell[][];
  start: Coordinate;
  end: Coordinate;
}

export interface SimulationResult {
  letters: string[];
  path: string[];
}
