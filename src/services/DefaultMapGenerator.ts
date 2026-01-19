import { injectable, inject } from 'tsyringe';
import { MapGenerator } from '../interfaces/MapGenerator';
import { FileLoader } from '../interfaces/FileLoader';
import { MapValidator } from '../interfaces/MapValidator';
import { SimulationMap } from '../interfaces/domain';
import { parseMapLines } from '../utils/parseMapLines';
import { Result, Ok } from '../types/result';
import { FileError, ValidationError } from '../types/errors';

@injectable()
export class DefaultMapGenerator implements MapGenerator {
  constructor(
    @inject('FileLoader') private readonly fileLoader: FileLoader,
    @inject('MapValidator') private readonly mapValidator: MapValidator,
  ) {}

  /**
   * Generates and validates maps from the content of a loaded txt file
   */
  async generateMap(
    fileName: string,
  ): Promise<Result<SimulationMap, FileError | ValidationError>> {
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
