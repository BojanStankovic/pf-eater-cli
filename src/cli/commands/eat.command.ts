import { Command } from 'commander';
import { container } from '../../di/container';
import { ISimulationRunner } from '../services/ISimulationRunner';
import { IResultPresenter } from '../presenters/IResultPresenter';

interface EatCommandOptions {
  map?: string;
  display?: boolean;
  all?: boolean;
}

function validateOptions(options: EatCommandOptions): string | null {
  if (options.map && options.all) {
    return 'Options --map and --all are mutually exclusive. Please use only one.';
  }

  if (!options.map && !options.all) {
    return 'Either --map <fileName> or --all must be specified.';
  }

  if (options.all && options.display) {
    return 'Option --display cannot be used with --all. Display mode is only available for single map simulation.';
  }

  return null;
}

export function createEatCommand(): Command {
  const command = new Command('eat')
    .description('Run the letter eater simulation')
    .option('-m, --map <fileName>', 'Name of the map file to simulate')
    .option(
      '-d, --display',
      'Display the simulation visually (single map only)',
    )
    .option('-a, --all', 'Simulate all maps from the maps directory')
    .action(async (options: EatCommandOptions) => {
      const presenter = container.resolve<IResultPresenter>('IResultPresenter');

      const validationError = validateOptions(options);
      if (validationError) {
        console.error(`Error: ${validationError}`);
        process.exit(1);
      }

      const runner = container.resolve<ISimulationRunner>('ISimulationRunner');

      if (options.all) {
        const results = await runner.runAll();

        // Check if any failed
        let hasFailures = false;
        results.forEach((result) => {
          if (!result.success) {
            hasFailures = true;
          }
        });

        if (hasFailures) {
          process.exit(1);
        }
      } else if (options.map) {
        const result = await runner.runSingle(
          options.map,
          options.display ?? false,
        );

        if (!result.success) {
          presenter.displayError(options.map, result.error);
          process.exit(1);
        }
      }
    });

  return command;
}
