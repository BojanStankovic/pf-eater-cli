import { CellType } from '../types/enums';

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

export const validateMap = (map: string[][]): boolean => {
  // Check if the map has the required number of start cells
  const startCount = map.reduce(
    (acc, row) => acc + row.filter((cell) => cell === CellType.Start).length,
    0,
  );

  if (startCount < MapValidationRules.requiredStartCount) {
    console.error(
      `Error: Map must have at least ${MapValidationRules.requiredStartCount} start cells`,
    );
    return false;
  }
  if (startCount > MapValidationRules.requiredStartCount) {
    console.error(
      `Error: Map can have ${MapValidationRules.requiredStartCount} start cell(s)`,
    );
    return false;
  }

  // Check if the map has the required number of end cells
  const endCount = map.reduce(
    (acc, row) => acc + row.filter((cell) => cell === CellType.End).length,
    0,
  );

  if (endCount < MapValidationRules.requiredEndCount) {
    console.error(
      `Error: Map must have at least ${MapValidationRules.requiredEndCount} end cells`,
    );
    return false;
  }
  if (endCount > MapValidationRules.requiredEndCount) {
    console.error(
      `Error: Map can have ${MapValidationRules.requiredEndCount} end cell(s)`,
    );
    return false;
  }

  // Check if the map contains only allowed characters
  if (
    map.some((row) =>
      row.some((cell) => !MapValidationRules.allowedChars.includes(cell)),
    )
  ) {
    console.error(`Error: Map contains invalid characters`);
    return false;
  }
  return true;
};
