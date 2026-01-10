import { ISimulationResult } from '../data-structures/interfaces/ISimulationResult';
import { ICoordinate } from '../data-structures/interfaces/ICoordinate';

/**
 * Interface for map solver operations
 */
export interface IMapSolver {
  /**
   * Simulates the map and renders the simulation
   * @param mapFileName - The name of the map file to simulate
   * @returns void
   */
  simulate(mapFileName: string): Promise<void>;

  /**
   * Simulates the map without rendering the simulation
   * @param mapFileName - The name of the map file to simulate
   * @returns void
   */
  simulateWithoutDisplay(mapFileName: string): Promise<void>;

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
