import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';

export interface IResultPresenter {
  displaySingleResult(mapName: string, result: ISimulationResult): void;

  displayAllResults(results: Map<string, ISimulationResult>): void;

  displayError(message: string): void;

  displayProgress(current: number, total: number, mapName: string): void;
}
