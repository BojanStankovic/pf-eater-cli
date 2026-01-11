import { injectable, inject } from 'tsyringe';
import { IMapGenerator } from './IMapGenerator';
import { IFileLoader } from '../io/IFileLoader';
import { IMapValidator } from '../validation/IMapValidator';
import { IMap } from './data-structures/interfaces/IMap';
import { parseMapLines } from '../utils/mapParser';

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
    const map = parseMapLines(lines);

    // Validate the map according to the rules
    if (!this.mapValidator.validateRules(map)) {
      throw new Error(`File ${fileName} does not contain a valid map`);
    }

    return map;
  }
}
