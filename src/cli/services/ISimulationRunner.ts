import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { Result } from '../../core/types/Result';
import { SimulationError } from '../../core/types/AppError';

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
