import { Command } from 'commander';
import { container } from '../../di/container';
import { ISimulationRunner } from '../services/ISimulationRunner';
import { IResultPresenter } from '../presenters/IResultPresenter';

interface EatCommandOptions {
  map?: string;
  display?: boolean;
  all?: boolean;
}

function validateOptions(
  options: EatCommandOptions,
  presenter: IResultPresenter,
): boolean {
  if (options.map && options.all) {
    presenter.displayError(
      'Options --map and --all are mutually exclusive. Please use only one.',
    );
    return false;
  }

  if (!options.map && !options.all) {
    presenter.displayError(
      'Either --map <fileName> or --all must be specified.',
    );
    return false;
  }

  if (options.all && options.display) {
    presenter.displayError(
      'Option --display cannot be used with --all. Display mode is only available for single map simulation.',
    );
    return false;
  }

  return true;
}

export function createEatCommand(): Command {
  const command = new Command('eat')
    .description('Run the letter eater simulation')
    .option('-m, --map <fileName>', 'Name of the map file to simulate')
    .option('-d, --display', 'Display the simulation visually (single map only)')
    .option('-a, --all', 'Simulate all maps from the maps directory')
    .action(async (options: EatCommandOptions) => {
      const presenter = container.resolve<IResultPresenter>('IResultPresenter');

      if (!validateOptions(options, presenter)) {
        process.exit(1);
      }

      const runner = container.resolve<ISimulationRunner>('ISimulationRunner');

      try {
        if (options.all) {
          await runner.runAll();
        } else if (options.map) {
          await runner.runSingle(options.map, options.display ?? false);
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error occurred';
        presenter.displayError(message);
        process.exit(1);
      }
    });

  return command;
}
