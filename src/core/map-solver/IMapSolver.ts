import { Coordinate, SimulationResult } from '../../types/domain';
import { Result } from '../../types/result';
import { SimulationError } from '../../types/errors';

/**
 * Interface for map solver operations
 */
export interface IMapSolver {
  /**
   * Simulates the map and renders the simulation
   * @param mapFileName - The name of the map file to simulate
   * @returns Result with simulation result, or SimulationError if failed
   */
  simulate(
    mapFileName: string,
  ): Promise<Result<SimulationResult, SimulationError>>;

  /**
   * Simulates the map without rendering the simulation
   * @param mapFileName - The name of the map file to simulate
   * @returns Result with simulation result, or SimulationError if failed
   */
  simulateWithoutDisplay(
    mapFileName: string,
  ): Promise<Result<SimulationResult, SimulationError>>;

  /**
   * Gets the current position of the path navigator (the robot emoji)
   * @returns The current position of the path navigator (the robot emoji)
   */
  getCurrentPosition(): Coordinate;

  /**
   * Gets the result of the simulation
   * @returns The result of the simulation
   */
  getResult(): SimulationResult;
}
