import { ISimulationResult } from '../data-structures/interfaces/ISimulationResult';
import { ICoordinate } from '../data-structures/interfaces/ICoordinate';

/**
 * Interface for map solver operations
 */
export interface IMapSolver {
  simulate(): Promise<void>;
  getCurrentPosition(): ICoordinate;
  getResult(): ISimulationResult;
}
