import { ICell } from './ICell';
import { ICoordinate } from './ICoordinate';

export interface IMap {
  width: number;
  height: number;
  cells: ICell[][];
  start: ICoordinate;
  end: ICoordinate;
}
