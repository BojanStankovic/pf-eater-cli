import { inject, injectable } from 'tsyringe';
import { ISimulationRunner } from './ISimulationRunner';
import { IMapSolver } from '../../core/map-solver/IMapSolver';
import { IResultPresenter } from '../presenters/IResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { getMapFiles } from '../../utils/fileSystemUtils';

@injectable()
export class SimulationRunner implements ISimulationRunner {
  constructor(
    @inject('IMapSolver') private readonly mapSolver: IMapSolver,
    @inject('IResultPresenter') private readonly presenter: IResultPresenter,
  ) {}

  async runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<ISimulationResult> {
    if (displaySimulation) {
      await this.mapSolver.simulate(mapFileName);
    } else {
      await this.mapSolver.simulateWithoutDisplay(mapFileName);
    }

    const result = this.mapSolver.getResult();
    this.presenter.displaySingleResult(mapFileName, result);

    return result;
  }

  async runAll(): Promise<Map<string, ISimulationResult>> {
    const mapFiles = getMapFiles();
    const results = new Map<string, ISimulationResult>();

    for (let i = 0; i < mapFiles.length; i++) {
      const mapFile = mapFiles[i];
      this.presenter.displayProgress(i + 1, mapFiles.length, mapFile);

      await this.mapSolver.simulateWithoutDisplay(mapFile);
      results.set(mapFile, this.mapSolver.getResult());
    }

    this.presenter.displayAllResults(results);

    return results;
  }
}
