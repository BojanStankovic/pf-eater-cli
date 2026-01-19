import { SimulationResult } from './domain';
import { Result } from '../types/result';
import { SimulationError } from '../types/errors';

export type SimulationResultMap = Map<
  string,
  Result<SimulationResult, SimulationError>
>;

export interface SimulationRunner {
  runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<Result<SimulationResult, SimulationError>>;

  runAll(): Promise<SimulationResultMap>;
}
