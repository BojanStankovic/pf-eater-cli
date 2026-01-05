import { injectable } from 'tsyringe';
import { CellType } from '../types/enums';
import { IMapValidator } from './IMapValidator';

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
  validateRules(map: string[][]): boolean {
    if (!this.validateStartRule(map)) {
      return false;
    }
    if (!this.validateEndRule(map)) {
      return false;
    }
    if (!this.validateAllowedCharactersRule(map)) {
      return false;
    }
    return true;
  }

  validatePath(map: string[][]): boolean {
    // TODO: implement the path validation
    // The path validation should check if the path is connected from the start to the end.
    // The path starts at the start cell.
    // The '-' and '|' characters are the path characters.
    // The '+' character is the intersection character.
    // The food can be on the intersection or on the path, but not on the start or end cell.
    // The path direction is maintained unless it hits an intersection.
    // The path can't have branches, it can only go straight or turn at an intersection.
    // The path should not contain any loops.
    return true;
  }

  private validateStartRule(map: string[][]): boolean {
    const startCount = map.reduce(
      (acc, row) => acc + row.filter((cell) => cell === CellType.Start).length,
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
  private validateEndRule(map: string[][]): boolean {
    const endCount = map.reduce(
      (acc, row) => acc + row.filter((cell) => cell === CellType.End).length,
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

  private validateAllowedCharactersRule(map: string[][]): boolean {
    if (
      map.some((row) =>
        row.some((cell) => !MapValidationRules.allowedChars.includes(cell)),
      )
    ) {
      console.error(`Error: Map contains invalid characters`);
      return false;
    }
    return true;
  }
}
