import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConsoleResultPresenter } from '../presenters/ConsoleResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { SimulationResultMap } from '../services/ISimulationRunner';
import { SimulationError } from '../../core/types/AppError';

describe('ConsoleResultPresenter', () => {
  let presenter: ConsoleResultPresenter;
  let consoleSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    presenter = new ConsoleResultPresenter();
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('displaySingleResult', () => {
    it('should display the map name and result', () => {
      const result: ISimulationResult = {
        letters: ['A', 'B', 'C'],
        path: ['@', '-', 'A', '-', 'B', '-', 'C', '-', 'x'],
      };

      presenter.displaySingleResult('test-map.txt', result);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Simulation completed for: test-map.txt',
      );
      expect(consoleSpy).toHaveBeenCalledWith('Letters collected: ABC');
      expect(consoleSpy).toHaveBeenCalledWith('Path taken: @-A-B-C-x');
    });

    it('should handle empty letters array', () => {
      const result: ISimulationResult = {
        letters: [],
        path: ['@', '-', 'x'],
      };

      presenter.displaySingleResult('empty-map.txt', result);

      expect(consoleSpy).toHaveBeenCalledWith('Letters collected: ');
    });
  });

  describe('displayAllResults', () => {
    it('should display results in a table format with status column', () => {
      const results: SimulationResultMap = new Map();
      results.set('map1.txt', {
        success: true,
        value: { letters: ['A', 'B'], path: ['@', 'A', 'B', 'x'] },
      });
      results.set('map2.txt', {
        success: true,
        value: { letters: ['X', 'Y', 'Z'], path: ['@', 'X', 'Y', 'Z', 'x'] },
      });

      presenter.displayAllResults(results);

      expect(consoleSpy).toHaveBeenCalledWith('\nSimulation Results:');
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Map'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Letters'),
      );
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Path'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Status'),
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '\nSummary: 2 succeeded, 0 failed',
      );
    });

    it('should handle empty results', () => {
      const results: SimulationResultMap = new Map();

      presenter.displayAllResults(results);

      expect(consoleSpy).toHaveBeenCalledWith(
        '\nSummary: 0 succeeded, 0 failed',
      );
    });

    it('should display failed results with error message in status', () => {
      const results: SimulationResultMap = new Map();
      results.set('map1.txt', {
        success: true,
        value: { letters: ['A'], path: ['@', 'A', 'x'] },
      });
      results.set('map2.txt', {
        success: false,
        error: {
          type: 'STUCK',
          position: { x: 3, y: 5 },
          message: 'Stuck at [3, 5]',
        },
      });

      presenter.displayAllResults(results);

      expect(consoleSpy).toHaveBeenCalledWith(
        '\nSummary: 1 succeeded, 1 failed',
      );
    });
  });

  describe('displayError', () => {
    it('should display error message with type', () => {
      const error: SimulationError = {
        type: 'STUCK',
        position: { x: 3, y: 5 },
        message: 'Stuck at [3, 5]',
      };

      presenter.displayError('test-map.txt', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error [STUCK]: test-map.txt');
      expect(consoleErrorSpy).toHaveBeenCalledWith('  Stuck at [3, 5]');
    });

    it('should display map error with validation details', () => {
      const error: SimulationError = {
        type: 'MAP_ERROR',
        error: {
          type: 'VALIDATION_ERROR',
          details: ['Missing start cell (@)'],
          message: 'Missing start cell (@)',
        },
        message: 'Missing start cell (@)',
      };

      presenter.displayError('invalid-map.txt', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error [MAP_ERROR]: invalid-map.txt',
      );
    });
  });

  describe('displayProgress', () => {
    it('should display progress information', () => {
      presenter.displayProgress(3, 10, 'current-map.txt');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[3/10] Processing current-map.txt...',
      );
    });
  });
});
