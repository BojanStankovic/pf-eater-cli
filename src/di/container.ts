import 'reflect-metadata';
import { container } from 'tsyringe';
import { MapValidator } from '../validation/mapValidator';
import { FileLoader } from '../io/FileLoader';
import { MapGenerator } from '../core/MapGenerator';
import { MapSolver } from '../core/map-solver/MapSolver';
import { ConsoleResultPresenter } from '../cli/presenters/ConsoleResultPresenter';
import { SimulationRunner } from '../cli/services/SimulationRunner';

/**
 * DI Container configuration
 * This file exports the configured TSyringe container.
 * All service registrations should be done here or in specific modules.
 */

// Register interface implementations
// This allows injecting via interface tokens for better testability
container.register('IMapValidator', { useClass: MapValidator });
container.register('IFileLoader', { useClass: FileLoader });
container.register('IMapGenerator', { useClass: MapGenerator });
container.register('IMapSolver', { useClass: MapSolver });
container.register('IResultPresenter', { useClass: ConsoleResultPresenter });
container.register('ISimulationRunner', { useClass: SimulationRunner });

export { container };
