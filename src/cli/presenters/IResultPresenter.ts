import { SimulationResult } from '../../types/domain';
import { SimulationResultMap } from '../services/ISimulationRunner';
import { SimulationError } from '../../types/errors';

export interface IResultPresenter {
  displaySingleResult(mapName: string, result: SimulationResult): void;

  displayAllResults(results: SimulationResultMap): void;

  displayError(mapName: string, error: SimulationError): void;

  displayProgress(current: number, total: number, mapName: string): void;
}
