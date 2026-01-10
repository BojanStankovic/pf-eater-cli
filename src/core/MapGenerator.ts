import { injectable, inject } from 'tsyringe';
import { IMapGenerator } from './IMapGenerator';
import { IFileLoader } from '../io/IFileLoader';
import { IMapValidator } from '../validation/IMapValidator';
import { IMap } from './data-structures/interfaces/IMap';
import { CellType } from '../types/enums';
import { ICell } from './data-structures/interfaces/ICell';

@injectable()
export class MapGenerator implements IMapGenerator {
  constructor(
    @inject('IFileLoader') private readonly fileLoader: IFileLoader,
    @inject('IMapValidator') private readonly mapValidator: IMapValidator,
  ) {}

  /**
   * Generates and validates maps from the content of a loaded txt file
   */
  async generateMap(fileName: string): Promise<IMap> {
    // Load file content
    const fileContent = await this.fileLoader.loadFile(fileName);

    // Parse the file content into a map structure
    const sanitizedContent = fileContent.replace(/\r\n/g, '\n');
    const lines = sanitizedContent.split('\n');

    const map: IMap = {
      // Width is the length of the longest line
      width: Math.max(...lines.map((line) => line.length)),
      height: lines.length,
      cells: lines.map((line) =>
        line.split('').map(
          (char) =>
            ({
              coord: { x: -1, y: -1 },
              type: char as CellType,
              isLetter: char.match(/[A-Z]/) !== null,
              isVisited: false,
            }) as ICell,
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

    // Validate the map according to the rules
    if (!this.mapValidator.validateRules(map)) {
      throw new Error(`File ${fileName} does not contain a valid map`);
    }

    return map;
  }
}
