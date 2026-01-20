import { type SimulationResult } from './domain';
import { type SimulationResultMap } from './SimulationRunner';
import { type SimulationError } from '@/types/errors';

export interface ResultPresenter {
  displaySingleResult(mapName: string, result: SimulationResult): void;

  displayAllResults(results: SimulationResultMap): void;

  displayError(mapName: string, error: SimulationError): void;
}
