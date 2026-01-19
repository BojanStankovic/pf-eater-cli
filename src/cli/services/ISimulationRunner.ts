import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { Result } from '../../types/result';
import { SimulationError } from '../../types/errors';

export type SimulationResultMap = Map<
  string,
  Result<ISimulationResult, SimulationError>
>;

export interface ISimulationRunner {
  runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<Result<ISimulationResult, SimulationError>>;

  runAll(): Promise<SimulationResultMap>;
}
