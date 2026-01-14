import { injectable } from 'tsyringe';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';
import { IMap } from '../core/data-structures/interfaces/IMap';
import { ICell } from '../core/data-structures/interfaces/ICell';
import { Result, Ok, Err } from '../core/types/Result';
import { ValidationError, createValidationError } from '../core/types/AppError';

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
  validateRules(map: IMap): Result<true, ValidationError> {
    const errors: string[] = [];

    const startError = this.validateStartRule(map.cells);
    if (startError) {
      errors.push(startError);
    }

    const endError = this.validateEndRule(map.cells);
    if (endError) {
      errors.push(endError);
    }

    const charError = this.validateAllowedCharactersRule(map.cells);
    if (charError) {
      errors.push(charError);
    }

    if (errors.length > 0) {
      return Err(createValidationError(errors));
    }

    return Ok(true);
  }

  private validateStartRule(mapCells: ICell[][]): string | null {
    const startCount = mapCells.reduce(
      (acc, row) =>
        acc + row.filter((cell) => cell.type === CellType.Start).length,
      0,
    );
    if (startCount < MapValidationRules.requiredStartCount) {
      return 'Missing start cell (@)';
    }
    if (startCount > MapValidationRules.requiredStartCount) {
      return 'Multiple start cells';
    }
    return null;
  }

  private validateEndRule(mapCells: ICell[][]): string | null {
    const endCount = mapCells.reduce(
      (acc, row) =>
        acc + row.filter((cell) => cell.type === CellType.End).length,
      0,
    );
    if (endCount < MapValidationRules.requiredEndCount) {
      return 'Missing end cell (x)';
    }
    if (endCount > MapValidationRules.requiredEndCount) {
      return 'Multiple end cells';
    }
    return null;
  }

  private validateAllowedCharactersRule(mapCells: ICell[][]): string | null {
    if (
      mapCells.some((row) =>
        row.some(
          (cell) => !MapValidationRules.allowedChars.includes(cell.type),
        ),
      )
    ) {
      return 'Invalid characters';
    }
    return null;
  }
}
