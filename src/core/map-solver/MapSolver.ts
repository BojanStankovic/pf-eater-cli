import { inject } from 'tsyringe';
import { IMap } from '../data-structures/interfaces/IMap';
import { IMapSolver } from './IMapSolver';
import { injectable } from 'tsyringe';
import { ICoordinate } from '../data-structures/interfaces/ICoordinate';
import { ISimulationResult } from '../data-structures/interfaces/ISimulationResult';
import { CellType } from '../../types/enums';
import { IMapGenerator } from '../IMapGenerator';

@injectable()
export class MapSolver implements IMapSolver {
  constructor(
    @inject('IMapGenerator') private readonly mapGenerator: IMapGenerator,
    private simulationResult: ISimulationResult = {
      letters: [],
      path: [],
    },
    private currentPosition: ICoordinate = { x: -1, y: -1 },
    private previousPosition: ICoordinate = { x: -1, y: -1 },
    private isFinished: boolean = false,
    private map: IMap = {
      width: -1,
      height: -1,
      cells: [],
      start: { x: -1, y: -1 },
      end: { x: -1, y: -1 },
    },
  ) {
    this.initialize();
  }

  public async simulate(): Promise<void> {
    this.render();
    while (!this.isFinished) {
      await this.sleep(500); // Slow down for visual effect
      this.step();
      this.render();
    }
  }

  /**
   * Gets the current position of the path navigator (the robot emoji)
   * @returns The current position of the path navigator (the robot emoji)
   */
  public getCurrentPosition(): ICoordinate {
    return this.currentPosition;
  }

  /**
   * Gets the result of the simulation
   * @returns The result of the simulation
   */
  public getResult(): ISimulationResult {
    return this.simulationResult;
  }

  private async initialize(): Promise<void> {
    this.map = await this.mapGenerator.generateMap('valid_map_01.txt');
    this.currentPosition = this.map.start;
    this.simulationResult.path.push(CellType.Start);
    this.previousPosition = this.map.start;
  }

  private step(): void {
    const nextMove = this.findNextMove();
    if (!nextMove) {
      throw new Error(
        `Stuck at [${this.currentPosition.x}, ${this.currentPosition.y}]! No valid moves.`,
      );
    }

    // Update State
    this.previousPosition = this.currentPosition;
    this.currentPosition = nextMove;
    const cellContent =
      this.map.cells[this.currentPosition.y][this.currentPosition.x];
    this.simulationResult.path.push(cellContent.type);
    if (cellContent.isLetter) {
      this.simulationResult.letters.push(cellContent.type);
    } else if (cellContent.type === CellType.End) {
      this.isFinished = true;
    }
  }

  private findNextMove(): ICoordinate | null {
    const { x, y } = this.currentPosition;
    // Look Up, Right, Down, Left!
    // We can't have negative coordinates or coordinates greater than the map width or height,
    // so we need to check for that and filter out the candidates that are outside the map boundaries
    const candidates = [
      { x, y: y - 1 }, // Up
      { x: x + 1, y }, // Right
      { x, y: y + 1 }, // Down
      { x: x - 1, y }, // Left
    ].filter(
      (cellCoord) =>
        cellCoord.x >= 0 &&
        cellCoord.y >= 0 &&
        cellCoord.x < this.map.width &&
        cellCoord.y < this.map.height,
    );

    for (const nextCellCoordinates of candidates) {
      // const nextCell =
      //   this.map.cells[nextCellCoordinates.y][nextCellCoordinates.x];
      // console.log(nextCell);

      if (this.isValidMove(nextCellCoordinates)) return nextCellCoordinates;
    }

    return null;
  }

  private isValidMove(cellCoord: ICoordinate): boolean {
    // Sanity check for boundaries
    if (
      cellCoord.y < 0 ||
      cellCoord.y >= this.map.cells.length ||
      cellCoord.x < 0 ||
      cellCoord.x >= this.map.cells[0].length
    ) {
      return false;
    }

    const cell = this.map.cells[cellCoord.y][cellCoord.x];

    // It is not possible to move to the previous position
    if (
      cellCoord.x === this.previousPosition.x &&
      cellCoord.y === this.previousPosition.y
    ) {
      return false;
    }

    // Can move to Path, Food, Intersection or End.
    return [
      CellType.HorizontalPath,
      CellType.VerticalPath,
      CellType.End,
      CellType.Intersection,
      CellType.LetterA,
      CellType.LetterB,
      CellType.LetterC,
      CellType.LetterD,
      CellType.LetterE,
      CellType.LetterF,
      CellType.LetterG,
      CellType.LetterH,
      CellType.LetterI,
      CellType.LetterJ,
      CellType.LetterK,
      CellType.LetterL,
      CellType.LetterM,
      CellType.LetterN,
      CellType.LetterO,
      CellType.LetterP,
      CellType.LetterQ,
      CellType.LetterR,
      CellType.LetterS,
      CellType.LetterT,
      CellType.LetterU,
      CellType.LetterV,
      CellType.LetterW,
      CellType.LetterX,
      CellType.LetterY,
      CellType.LetterZ,
    ].includes(cell.type);
  }

  private render(): void {
    console.clear();
    const output = this.map.cells
      .map((row, y) => {
        return row
          .map((cell, x) => {
            if (x === this.currentPosition.x && y === this.currentPosition.y) {
              // TODO: Robot emoji shifts the whole map line to the right visually
              return '🤖';
            }
            return cell.type;
          })
          .join('');
      })
      .join('\n');
    console.log('--------------------------------');
    if (this.simulationResult.letters.length <= 0) {
      console.log('No food collected yet!');
    } else {
      console.log(`Food Collected: ${this.simulationResult.letters.join('')}`);
    }
    console.log(`Path traversed: ${this.simulationResult.path.join('')}`);
    console.log(
      `Current Position: X=${this.currentPosition.x}, Y=${this.currentPosition.y}`,
    );
    console.log(output);
    console.log('--------------------------------');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Path Navigator Rules:
// The path must be connected from the start to the end.
// The path starts at the start cell.
// The '-' and '|' characters are the path characters.
// The '+' character is the intersection character.
// The food can be on the intersection or on the path, but not on the start or end cell.
// The path direction is maintained unless it hits an intersection.
// The path can't have branches, it can only go straight or turn at an intersection.
