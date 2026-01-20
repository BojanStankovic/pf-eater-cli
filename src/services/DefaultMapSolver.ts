import { inject, injectable } from 'tsyringe';
import {
  SimulationMap,
  Coordinate,
  SimulationResult,
  Cell,
} from '@/interfaces/domain';
import { CellType } from '@/types/enums';
import { MapSolver } from '@/interfaces/MapSolver';
import { MapGenerator } from '@/interfaces/MapGenerator';
import { Result, Ok, Err } from '@/types/result';
import {
  SimulationError,
  createStuckError,
  createMapError,
} from '@/types/errors';
import { ENV_CONFIG } from '@/config/env';

const UNINITIALIZED_NUMBER_VALUE = -1;
const DIRECTION_DELTAS = [
  { dx: 0, dy: -1 }, // Up
  { dx: 1, dy: 0 }, // Right
  { dx: 0, dy: 1 }, // Down
  { dx: -1, dy: 0 }, // Left
] as const;

@injectable()
export class DefaultMapSolver implements MapSolver {
  private simulationResult: SimulationResult = { letters: [], path: [] };
  private currentPosition: Coordinate = {
    x: UNINITIALIZED_NUMBER_VALUE,
    y: UNINITIALIZED_NUMBER_VALUE,
  };
  private previousPosition: Coordinate = {
    x: UNINITIALIZED_NUMBER_VALUE,
    y: UNINITIALIZED_NUMBER_VALUE,
  };
  private isFinished = false;
  private stuckError: SimulationError | null = null;
  private stuckReason: string | undefined = undefined;
  private map: SimulationMap = {
    width: UNINITIALIZED_NUMBER_VALUE,
    height: UNINITIALIZED_NUMBER_VALUE,
    cells: [],
    start: {
      x: UNINITIALIZED_NUMBER_VALUE,
      y: UNINITIALIZED_NUMBER_VALUE,
    },
    end: {
      x: UNINITIALIZED_NUMBER_VALUE,
      y: UNINITIALIZED_NUMBER_VALUE,
    },
  };

  constructor(
    @inject('MapGenerator') private readonly mapGenerator: MapGenerator
  ) {}

  public async simulate(
    mapFileName: string
  ): Promise<Result<SimulationResult, SimulationError>> {
    const initResult = await this.initialize(mapFileName);
    if (!initResult.success) {
      return initResult;
    }

    this.render();
    while (!this.isFinished && !this.stuckError) {
      await this.sleep(ENV_CONFIG.RENDER_DELAY_MS);
      this.step();
      this.render();
    }

    if (this.stuckError) {
      return Err(this.stuckError);
    }

    return Ok(this.simulationResult);
  }

  public async simulateWithoutDisplay(
    mapFileName: string
  ): Promise<Result<SimulationResult, SimulationError>> {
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

  public getCurrentPosition(): Coordinate {
    return this.currentPosition;
  }

  public getResult(): SimulationResult {
    return this.simulationResult;
  }

  private async initialize(
    mapFileName: string
  ): Promise<Result<SimulationResult, SimulationError>> {
    // Reset state for reusability
    this.simulationResult = { letters: [], path: [] };
    this.isFinished = false;
    this.stuckError = null;
    this.stuckReason = undefined;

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
        this.stuckReason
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

  private findNextMove(): Coordinate | null {
    const validMoves = this.getAdjacentCoordinates().filter((coord) =>
      this.isValidMove(coord)
    );

    if (validMoves.length === 0) {
      return null;
    }

    if (this.isAtStartPosition()) {
      return this.handleStartPosition(validMoves);
    }

    const currentCell = this.getCellFromCoordinates(this.currentPosition);
    if (currentCell?.type === CellType.Turn) {
      return this.handleTurnPosition(validMoves);
    }

    return this.continueInDirection(validMoves);
  }

  private isAtStartPosition(): boolean {
    return (
      this.currentPosition.x === this.map.start.x &&
      this.currentPosition.y === this.map.start.y
    );
  }

  private handleStartPosition(validMoves: Coordinate[]): Coordinate | null {
    if (validMoves.length > 1) {
      this.stuckReason = 'branching';
      return null;
    }
    return validMoves[0];
  }

  private handleTurnPosition(validMoves: Coordinate[]): Coordinate | null {
    const turnCandidates = this.isMovingVertically()
      ? validMoves.filter((coord) => coord.y === this.currentPosition.y)
      : validMoves.filter((coord) => coord.x === this.currentPosition.x);

    if (turnCandidates.length === 0) {
      return null;
    }
    if (turnCandidates.length > 1) {
      this.stuckReason = 'branching';
      return null;
    }
    return turnCandidates[0];
  }

  private continueInDirection(validMoves: Coordinate[]): Coordinate | null {
    if (validMoves.length === 1) {
      return validMoves[0];
    }

    if (this.isMovingVertically()) {
      return (
        validMoves.find((coord) => coord.x === this.currentPosition.x) ?? null
      );
    }
    if (this.isMovingHorizontally()) {
      return (
        validMoves.find((coord) => coord.y === this.currentPosition.y) ?? null
      );
    }

    return null;
  }

  private isMovingVertically(): boolean {
    return this.previousPosition.x === this.currentPosition.x;
  }

  private isMovingHorizontally(): boolean {
    return this.previousPosition.y === this.currentPosition.y;
  }

  private isValidMove(cellCoord: Coordinate): boolean {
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

    // Can move to Path, Food, Turn or End.
    return (
      cell.type === CellType.HorizontalPath ||
      cell.type === CellType.VerticalPath ||
      cell.type === CellType.End ||
      cell.type === CellType.Turn ||
      cell.isLetter
    );
  }

  private getCellFromCoordinates(coord: Coordinate): Cell | null {
    return this.map.cells[coord.y][coord.x];
  }

  private render(): void {
    console.clear();
    const output = this.map.cells
      .map((row, y) =>
        row
          .map((cell, x) => {
            if (x === this.currentPosition.x && y === this.currentPosition.y) {
              // FIXME: Robot emoji visually shifts the whole line to the right
              return '🤖';
            }
            return cell.type;
          })
          .join('')
      )
      .join('\n');
    console.log('--------------------------------');
    if (this.simulationResult.letters.length <= 0) {
      console.log('No food collected yet!');
    } else {
      console.log(`Food Collected: ${this.simulationResult.letters.join('')}`);
    }
    console.log(`Path traversed: ${this.simulationResult.path.join('')}`);
    console.log(
      `Current Position: X=${this.currentPosition.x}, Y=${this.currentPosition.y}`
    );
    console.log(output);
    console.log('--------------------------------');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getAdjacentCoordinates(): Coordinate[] {
    const { x, y } = this.currentPosition;
    return DIRECTION_DELTAS.map((delta) => ({
      x: x + delta.dx,
      y: y + delta.dy,
    })).filter(
      (coord) =>
        coord.x >= 0 &&
        coord.y >= 0 &&
        coord.x < this.map.width &&
        coord.y < this.map.height
    );
  }
}
