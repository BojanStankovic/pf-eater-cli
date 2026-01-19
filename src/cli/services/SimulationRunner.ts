import { inject, injectable } from 'tsyringe';
import { ISimulationRunner, SimulationResultMap } from './ISimulationRunner';
import { IMapSolver } from '../../core/map-solver/IMapSolver';
import { IResultPresenter } from '../presenters/IResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { getMapFiles } from '../../utils/fileSystemUtils';
import { Result } from '../../core/types/Result';
import { SimulationError } from '../../core/types/AppError';

@injectable()
export class SimulationRunner implements ISimulationRunner {
  constructor(
    @inject('IMapSolver') private readonly mapSolver: IMapSolver,
    @inject('IResultPresenter') private readonly presenter: IResultPresenter,
  ) {}

  async runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<Result<ISimulationResult, SimulationError>> {
    const result = displaySimulation
      ? await this.mapSolver.simulate(mapFileName)
      : await this.mapSolver.simulateWithoutDisplay(mapFileName);

    if (result.success) {
      this.presenter.displaySingleResult(mapFileName, result.value);
    }

    return result;
  }

  async runAll(): Promise<SimulationResultMap> {
    const mapFiles = getMapFiles();
    const results: SimulationResultMap = new Map();

    for (let i = 0; i < mapFiles.length; i++) {
      const mapFile = mapFiles[i];
      this.presenter.displayProgress(i + 1, mapFiles.length, mapFile);

      const result = await this.mapSolver.simulateWithoutDisplay(mapFile);
      results.set(mapFile, result);
    }

    this.presenter.displayAllResults(results);

    return results;
  }
}
