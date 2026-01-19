import { injectable, inject } from 'tsyringe';
import { IMapGenerator } from './IMapGenerator';
import { IFileLoader } from '../io/IFileLoader';
import { IMapValidator } from '../validation/IMapValidator';
import { IMap } from './data-structures/interfaces/IMap';
import { parseMapLines } from '../utils/mapParser';
import { Result, Ok } from '../types/result';
import { FileError, ValidationError } from '../types/errors';

@injectable()
export class MapGenerator implements IMapGenerator {
  constructor(
    @inject('IFileLoader') private readonly fileLoader: IFileLoader,
    @inject('IMapValidator') private readonly mapValidator: IMapValidator,
  ) {}

  /**
   * Generates and validates maps from the content of a loaded txt file
   */
  async generateMap(
    fileName: string,
  ): Promise<Result<IMap, FileError | ValidationError>> {
    // Load file content
    const fileResult = await this.fileLoader.loadFile(fileName);

    if (!fileResult.success) {
      return fileResult;
    }

    // Parse the file content into a map structure
    const sanitizedContent = fileResult.value.replace(/\r\n/g, '\n');
    const lines = sanitizedContent.split('\n');
    const map = parseMapLines(lines);

    // Validate the map according to the rules
    const validationResult = this.mapValidator.validateRules(map);
    if (!validationResult.success) {
      return validationResult;
    }

    return Ok(map);
  }
}
