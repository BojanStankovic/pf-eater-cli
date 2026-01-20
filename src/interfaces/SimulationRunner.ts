import { type SimulationResult } from './domain';
import { type Result } from '@/types/result';
import { type SimulationError } from '@/types/errors';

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
