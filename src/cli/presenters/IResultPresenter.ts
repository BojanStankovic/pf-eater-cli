import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { SimulationResultMap } from '../services/ISimulationRunner';
import { SimulationError } from '../../core/types/AppError';

export interface IResultPresenter {
  displaySingleResult(mapName: string, result: ISimulationResult): void;

  displayAllResults(results: SimulationResultMap): void;

  displayError(mapName: string, error: SimulationError): void;

  displayProgress(current: number, total: number, mapName: string): void;
}
