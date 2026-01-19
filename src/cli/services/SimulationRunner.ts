import { inject, injectable } from 'tsyringe';
import { SimulationRunner, SimulationResultMap } from '../../interfaces/SimulationRunner';
import { MapSolver } from '../../interfaces/MapSolver';
import { ResultPresenter } from '../../interfaces/ResultPresenter';
import { SimulationResult } from '../../interfaces/domain';
import { getMapFiles } from '../../utils/fileSystemUtils';
import { Result } from '../../types/result';
import { SimulationError } from '../../types/errors';

@injectable()
export class DefaultSimulationRunner implements SimulationRunner {
  constructor(
    @inject('IMapSolver') private readonly mapSolver: MapSolver,
    @inject('IResultPresenter') private readonly presenter: ResultPresenter,
  ) {}

  async runSingle(
    mapFileName: string,
    displaySimulation: boolean,
  ): Promise<Result<SimulationResult, SimulationError>> {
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
