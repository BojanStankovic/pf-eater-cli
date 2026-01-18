import { inject } from 'tsyringe';
import { IMap } from '../data-structures/interfaces/IMap';
import { IMapSolver } from './IMapSolver';
import { injectable } from 'tsyringe';
import { ICoordinate } from '../data-structures/interfaces/ICoordinate';
import { ISimulationResult } from '../data-structures/interfaces/ISimulationResult';
import { CellType } from '../../types/enums';
import { IMapGenerator } from '../IMapGenerator';
import { ICell } from '../data-structures/interfaces/ICell';
import { Result, Ok, Err } from '../types/Result';
import {
  SimulationError,
  createStuckError,
  createMapError,
} from '../types/AppError';

@injectable()
export class MapSolver implements IMapSolver {
  private stuckError: SimulationError | null = null;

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
  ) {}

  public async simulate(
    mapFileName: string,
  ): Promise<Result<ISimulationResult, SimulationError>> {
    const initResult = await this.initialize(mapFileName);
    if (!initResult.success) {
      return initResult;
    }

    this.render();
    while (!this.isFinished && !this.stuckError) {
      await this.sleep(100); // Slow down for visual effect
      this.step();
      this.render();
    }

    if (this.stuckError) {
      return Err(this.stuckError);
    }

    return Ok(this.simulationResult);
  }

  public async simulateWithoutDisplay(
    mapFileName: string,
  ): Promise<Result<ISimulationResult, SimulationError>> {
    const initResult = await this.initialize(mapFileName);
    if (!initResult.success) {
      return initResult;
    }

    while (!this.isFinished && !this.stuckError) {
      this.step();
    }

    if (this.stuckError) {
      return Err(this.stuckError);
    }

    return Ok(this.simulationResult);
  }

  public getCurrentPosition(): ICoordinate {
    return this.currentPosition;
  }

  public getResult(): ISimulationResult {
    return this.simulationResult;
  }

  private async initialize(
    mapFileName: string,
  ): Promise<Result<ISimulationResult, SimulationError>> {
    // Reset state for reusability
    this.simulationResult = { letters: [], path: [] };
    this.isFinished = false;
    this.stuckError = null;

    const mapResult = await this.mapGenerator.generateMap(mapFileName);
    if (!mapResult.success) {
      return Err(createMapError(mapResult.error));
    }

    this.map = mapResult.value;
    this.currentPosition = this.map.start;
    this.simulationResult.path.push(CellType.Start);
    this.previousPosition = this.map.start;

    return Ok(this.simulationResult);
  }

  private step(): void {
    const nextMove = this.findNextMove();
    if (!nextMove) {
      this.stuckError = createStuckError(
        this.currentPosition.x,
        this.currentPosition.y,
      );
      return;
    }

    // Update State
    this.previousPosition = this.currentPosition;
    this.currentPosition = nextMove;
    const cellContent =
      this.map.cells[this.currentPosition.y][this.currentPosition.x];
    this.simulationResult.path.push(cellContent.type);
    if (cellContent.isLetter && !cellContent.isVisited) {
      this.simulationResult.letters.push(cellContent.type);
      this.map.cells[this.currentPosition.y][this.currentPosition.x].isVisited =
        true;
    } else if (cellContent.type === CellType.End) {
      this.isFinished = true;
    }
  }

  private findNextMove(): ICoordinate | null {
    const { x, y } = this.currentPosition;
    // Look Up, Right, Down, Left!
    // We can't have negative coordinates or coordinates greater than the map width or height,
    // so we need to check for that and filter out the candidates that are outside the map boundaries
    const allCandidates = [
      { x, y: y - 1 }, // Up
      { x: x + 1, y }, // Right
      { x, y: y + 1 }, // Down
      { x: x - 1, y }, // Left
    ].filter(
      (coord) =>
        coord.x >= 0 &&
        coord.y >= 0 &&
        coord.x < this.map.width &&
        coord.y < this.map.height,
    );

    const validCandidates: ICoordinate[] = [];
    for (const candidate of allCandidates) {
      const isValid = this.isValidMove(candidate);
      if (isValid) {
        validCandidates.push(candidate);
      }
    }

    if (validCandidates.length === 0) {
      return null;
    }

    // Out of the valid candidates, return the one that keeps the direction
    // of the movement consistent by checking the previous position and the current position.
    // If the previous position and the current position are in the same row, return the one
    // that keeps the direction of the movement consistent.
    // If the previous position and the current position are in the same column, return the one
    // that keeps the direction of the movement consistent.
    // If this is the start of the path, return the first valid candidate.
    if (
      this.currentPosition.x === this.map.start.x &&
      this.currentPosition.y === this.map.start.y
    ) {
      return validCandidates[0];
    }

    const currentCell = this.getCellFromCoordinates(this.currentPosition);

    // At an intersection, the robot MUST turn (cannot go straight)
    if (currentCell?.type === CellType.Turn) {
      // Find candidates that represent a turn (perpendicular to current direction)
      const turnCandidates: ICoordinate[] = [];

      if (this.previousPosition.x === this.currentPosition.x) {
        // Currently moving vertically, must turn horizontally
        turnCandidates.push(
          ...validCandidates.filter(
            (coordinate) => coordinate.y === this.currentPosition.y,
          ),
        );
      } else if (this.previousPosition.y === this.currentPosition.y) {
        // Currently moving horizontally, must turn vertically
        turnCandidates.push(
          ...validCandidates.filter(
            (coordinate) => coordinate.x === this.currentPosition.x,
          ),
        );
      }

      // At the turn, there must be exactly ONE valid turn option
      // Zero options = nowhere to turn (unsolvable)
      // Multiple options = ambiguous turn (unsolvable)
      if (turnCandidates.length !== 1) {
        return null;
      }

      return turnCandidates[0];
    }

    if (validCandidates.length === 1) {
      return validCandidates[0];
    }

    if (this.previousPosition.x === this.currentPosition.x) {
      return (
        validCandidates.find(
          (coordinate) => coordinate.x === this.currentPosition.x,
        ) ?? null
      );
    } else if (this.previousPosition.y === this.currentPosition.y) {
      return (
        validCandidates.find(
          (coordinate) => coordinate.y === this.currentPosition.y,
        ) ?? null
      );
    }

    return null;
  }

  private isValidMove(cellCoord: ICoordinate): boolean {
    const cell = this.getCellFromCoordinates(cellCoord);
    if (!cell) {
      return false;
    }

    // It is not possible to move to the previous position
    if (
      cellCoord.x === this.previousPosition.x &&
      cellCoord.y === this.previousPosition.y
    ) {
      return false;
    }

    // Can move to Path, Food, Intersection or End.
    return (
      cell.type === CellType.HorizontalPath ||
      cell.type === CellType.VerticalPath ||
      cell.type === CellType.End ||
      cell.type === CellType.Turn ||
      cell.isLetter
    );
  }

  private getCellFromCoordinates(coord: ICoordinate): ICell | null {
    return this.map.cells[coord.y][coord.x];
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
