import 'reflect-metadata';
import { container } from 'tsyringe';
import { MapValidator } from '../validation/mapRulesValidator';
import { FileLoader } from '../io/FileLoader';

/**
 * DI Container configuration
 * This file exports the configured TSyringe container.
 * All service registrations should be done here or in specific modules.
 */

// Register interface implementations
// This allows injecting via interface tokens for better testability
container.register('IMapValidator', { useClass: MapValidator });
container.register('IFileLoader', { useClass: FileLoader });

export { container };
