import { Command } from 'commander';
import { container } from '@/di/container';
import { type SimulationRunner } from '@/interfaces/SimulationRunner';
import { type ResultPresenter } from '@/interfaces/ResultPresenter';

export interface EatCommandOptions {
  map?: string;
  display?: boolean;
  all?: boolean;
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export function validateOptions(options: EatCommandOptions): ValidationResult {
  if (options.map && options.all) {
    return {
      valid: false,
      error:
        'Options --map and --all are mutually exclusive. Please use only one.',
    };
  }

  if (!options.map && !options.all) {
    return {
      valid: false,
      error: 'Either --map <fileName> or --all must be specified.',
    };
  }

  if (options.all && options.display) {
    return {
      valid: false,
      error:
        'Option --display cannot be used with --all. Display mode is only available for single map simulation.',
    };
  }

  return { valid: true };
}

export function createEatCommand(): Command {
  const command = new Command('eat')
    .description('Run the letter eater simulation')
    .option('-m, --map <fileName>', 'Name of the map file to simulate')
    .option(
      '-d, --display',
      'Display the simulation visually (single map only)'
    )
    .option('-a, --all', 'Simulate all maps from the maps directory')
    .action(async (options: EatCommandOptions) => {
      const presenter = container.resolve<ResultPresenter>('ResultPresenter');

      const validationResult = validateOptions(options);
      if (!validationResult.valid) {
        console.error(`Error: ${validationResult.error}`);
        process.exit(1);
      }

      const runner = container.resolve<SimulationRunner>('SimulationRunner');

      if (options.all) {
        await runner.runAll();
      } else if (options.map) {
        const result = await runner.runSingle(
          options.map,
          options.display ?? false
        );

        if (!result.success) {
          presenter.displayError(options.map, result.error);
          process.exit(1);
        }
      }
    });

  return command;
}
