import { injectable } from 'tsyringe';
import { IResultPresenter } from './IResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { TableFormatter } from '../utils/TableFormatter';

@injectable()
export class ConsoleResultPresenter implements IResultPresenter {
  displaySingleResult(mapName: string, result: ISimulationResult): void {
    console.log(`Simulation completed for: ${mapName}`);
    console.log(`Letters collected: ${result.letters.join('')}`);
    console.log(`Path taken: ${result.path.join('')}`);
  }

  displayAllResults(results: Map<string, ISimulationResult>): void {
    const formatter = new TableFormatter([
      { header: 'Map' },
      { header: 'Letters' },
      { header: 'Path' },
    ]);

    const rows = Array.from(results.entries()).map(([mapName, result]) => ({
      Map: mapName,
      Letters: result.letters.join(''),
      Path: result.path.join(''),
    }));

    console.log('\nSimulation Results:');
    console.log(formatter.format(rows));
    console.log(`\nTotal maps processed: ${results.size}`);
  }

  displayError(message: string): void {
    console.error(`Error: ${message}`);
  }

  displayProgress(current: number, total: number, mapName: string): void {
    console.log(`[${current}/${total}] Processing ${mapName}...`);
  }
}
