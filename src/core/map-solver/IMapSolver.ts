import { ISimulationResult } from '../data-structures/interfaces/ISimulationResult';
import { ICoordinate } from '../data-structures/interfaces/ICoordinate';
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
  ): Promise<Result<ISimulationResult, SimulationError>>;

  /**
   * Simulates the map without rendering the simulation
   * @param mapFileName - The name of the map file to simulate
   * @returns Result with simulation result, or SimulationError if failed
   */
  simulateWithoutDisplay(
    mapFileName: string,
  ): Promise<Result<ISimulationResult, SimulationError>>;

  /**
   * Gets the current position of the path navigator (the robot emoji)
   * @returns The current position of the path navigator (the robot emoji)
   */
  getCurrentPosition(): ICoordinate;

  /**
   * Gets the result of the simulation
   * @returns The result of the simulation
   */
  getResult(): ISimulationResult;
}
