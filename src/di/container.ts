import 'reflect-metadata';
import { container } from 'tsyringe';
import { DefaultMapValidator } from '../validation/DefaultMapValidator';
import { DefaultFileLoader } from '../services/DefaultFileLoader';
import { DefaultMapGenerator } from '../services/DefaultMapGenerator';
import { DefaultMapSolver } from '../services/DefaultMapSolver';
import { ConsoleResultPresenter } from '../services/ConsoleResultPresenter';
import { DefaultSimulationRunner } from '../services/SimulationRunner';

/**
 * DI Container configuration
 * This file exports the configured TSyringe container.
 * All service registrations should be done here or in specific modules.
 */

// Register interface implementations
// This allows injecting via interface tokens for better testability
container.register('MapValidator', { useClass: DefaultMapValidator });
container.register('FileLoader', { useClass: DefaultFileLoader });
container.register('MapGenerator', { useClass: DefaultMapGenerator });
container.register('MapSolver', { useClass: DefaultMapSolver });
container.register('ResultPresenter', { useClass: ConsoleResultPresenter });
container.register('SimulationRunner', { useClass: DefaultSimulationRunner });

export { container };
