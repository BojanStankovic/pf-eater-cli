import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';

export interface ISimulationRunner {
  runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<ISimulationResult>;

  runAll(): Promise<Map<string, ISimulationResult>>;
}
