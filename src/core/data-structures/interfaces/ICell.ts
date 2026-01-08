import { CellType } from '../../../types/enums';
import { ICoordinate } from './ICoordinate';

export interface ICell {
  coord: ICoordinate;
  type: CellType;
  isLetter: boolean;
  isCollected: boolean;
}
