import { injectable } from 'tsyringe';
import { IResultPresenter } from './IResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { TableFormatter } from '../utils/TableFormatter';
import { SimulationResultMap } from '../services/ISimulationRunner';
import { SimulationError, getErrorMessage } from '../../core/types/AppError';

@injectable()
export class ConsoleResultPresenter implements IResultPresenter {
  displaySingleResult(mapName: string, result: ISimulationResult): void {
    console.log(`Simulation completed for: ${mapName}`);
    console.log(`Letters collected: ${result.letters.join('')}`);
    console.log(`Path taken: ${result.path.join('')}`);
  }

  displayAllResults(results: SimulationResultMap): void {
    const formatter = new TableFormatter([
      { header: 'Map' },
      { header: 'Letters' },
      { header: 'Path' },
      { header: 'Status' },
    ]);

    const rows = Array.from(results.entries()).map(([mapName, result]) => {
      if (result.success) {
        return {
          Map: mapName,
          Letters: result.value.letters.join(''),
          Path: result.value.path.join(''),
          Status: 'OK',
        };
      } else {
        return {
          Map: mapName,
          Letters: '-',
          Path: '-',
          Status: getErrorMessage(result.error),
        };
      }
    });

    let successCount = 0;
    let failureCount = 0;
    results.forEach((result) => {
      if (result.success) {
        successCount++;
      } else {
        failureCount++;
      }
    });

    console.log('\nSimulation Results:');
    console.log(formatter.format(rows));
    console.log(`\nSummary: ${successCount} succeeded, ${failureCount} failed`);
  }

  displayError(mapName: string, error: SimulationError): void {
    console.error(`Error [${error.type}]: ${mapName}`);
    console.error(`  ${getErrorMessage(error)}`);
  }

  displayProgress(current: number, total: number, mapName: string): void {
    console.log(`[${current}/${total}] Processing ${mapName}...`);
  }
}
