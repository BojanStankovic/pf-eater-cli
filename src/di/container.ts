import 'reflect-metadata';
import { container } from 'tsyringe';
import { DefaultMapValidator } from '../validation/DefaultMapValidator';
import { DefaultFileLoader } from '../io/DefaultFileLoader';
import { DefaultMapGenerator } from '../core/DefaultMapGenerator';
import { DefaultMapSolver } from '../core/map-solver/DefaultMapSolver';
import { ConsoleResultPresenter } from '../cli/presenters/ConsoleResultPresenter';
import { DefaultSimulationRunner } from '../cli/services/SimulationRunner';

/**
 * DI Container configuration
 * This file exports the configured TSyringe container.
 * All service registrations should be done here or in specific modules.
 */

// Register interface implementations
// This allows injecting via interface tokens for better testability
container.register('IMapValidator', { useClass: DefaultMapValidator });
container.register('IFileLoader', { useClass: DefaultFileLoader });
container.register('IMapGenerator', { useClass: DefaultMapGenerator });
container.register('IMapSolver', { useClass: DefaultMapSolver });
container.register('IResultPresenter', { useClass: ConsoleResultPresenter });
container.register('ISimulationRunner', { useClass: DefaultSimulationRunner });

export { container };
