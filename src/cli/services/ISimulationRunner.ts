import { SimulationResult } from '../../types/domain';
import { Result } from '../../types/result';
import { SimulationError } from '../../types/errors';

export type SimulationResultMap = Map<
  string,
  Result<SimulationResult, SimulationError>
>;

export interface ISimulationRunner {
  runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<Result<SimulationResult, SimulationError>>;

  runAll(): Promise<SimulationResultMap>;
}
