import { injectable } from 'tsyringe';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';
import { IMap } from '../core/data-structures/interfaces/IMap';
import { ICell } from '../core/data-structures/interfaces/ICell';

const MapValidationRules = {
  allowedChars: [
    ' ',
    '@',
    'x',
    '-',
    '|',
    '+',
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'J',
    'K',
    'L',
    'M',
    'N',
    'O',
    'P',
    'Q',
    'R',
    'S',
    'T',
    'U',
    'V',
    'W',
    'X',
    'Y',
    'Z',
  ],
  requiredStartCount: 1,
  requiredEndCount: 1,
};

@injectable()
export class MapValidator implements IMapValidator {
  validateRules(map: IMap): boolean {
    if (!this.validateStartRule(map.cells)) {
      return false;
    }
    if (!this.validateEndRule(map.cells)) {
      return false;
    }
    if (!this.validateAllowedCharactersRule(map.cells)) {
      return false;
    }
    return true;
  }

  private validateStartRule(mapCells: ICell[][]): boolean {
    const startCount = mapCells.reduce(
      (acc, row) =>
        acc + row.filter((cell) => cell.type === CellType.Start).length,
      0,
    );
    if (startCount < MapValidationRules.requiredStartCount) {
      console.error(
        `Error: Map must have at least ${MapValidationRules.requiredStartCount} start cell(s)`,
      );
      return false;
    }
    if (startCount > MapValidationRules.requiredStartCount) {
      console.error(
        `Error: Map can have ${MapValidationRules.requiredStartCount} start cell(s)`,
      );
      return false;
    }
    return true;
  }

  // TODO: it is possible that multiple end cells are valid, but we should still validate
  // that there is at least one end cell. This is because the path validator will validate
  // that the path is connected from the start to the end and once the first end is found,
  // the path validator will return true, and the eating algorithm will stop. So if there
  // are multiple end cells, the path validator will return true for the first end cell
  // and then return false for the second end cell.
  private validateEndRule(mapCells: ICell[][]): boolean {
    const endCount = mapCells.reduce(
      (acc, row) =>
        acc + row.filter((cell) => cell.type === CellType.End).length,
      0,
    );
    if (endCount < MapValidationRules.requiredEndCount) {
      console.error(
        `Error: Map must have at least ${MapValidationRules.requiredEndCount} end cell(s)`,
      );
      return false;
    }
    if (endCount > MapValidationRules.requiredEndCount) {
      console.error(
        `Error: Map can have ${MapValidationRules.requiredEndCount} end cell(s)`,
      );
      return false;
    }
    return true;
  }

  private validateAllowedCharactersRule(mapCells: ICell[][]): boolean {
    if (
      mapCells.some((row) =>
        row.some(
          (cell) => !MapValidationRules.allowedChars.includes(cell.type),
        ),
      )
    ) {
      console.error(`Error: Map contains invalid characters`);
      return false;
    }
    return true;
  }
}
