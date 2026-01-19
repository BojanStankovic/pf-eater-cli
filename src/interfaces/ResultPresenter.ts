import { SimulationResult } from './domain';
import { SimulationResultMap } from './SimulationRunner';
import { SimulationError } from '../types/errors';

export interface ResultPresenter {
  displaySingleResult(mapName: string, result: SimulationResult): void;

  displayAllResults(results: SimulationResultMap): void;

  displayError(mapName: string, error: SimulationError): void;

  displayProgress(current: number, total: number, mapName: string): void;
}
