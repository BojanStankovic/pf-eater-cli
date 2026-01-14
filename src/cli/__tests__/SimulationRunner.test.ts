import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { SimulationRunner } from '../services/SimulationRunner';
import { IMapSolver } from '../../core/map-solver/IMapSolver';
import { IResultPresenter } from '../presenters/IResultPresenter';
import { ISimulationResult } from '../../core/data-structures/interfaces/ISimulationResult';
import { Result } from '../../core/types/Result';
import { SimulationError } from '../../core/types/AppError';
import { SimulationResultMap } from '../services/ISimulationRunner';

vi.mock('../../utils/fileSystemUtils', () => ({
  getMapFiles: vi.fn(() => ['map1.txt', 'map2.txt']),
}));

describe('SimulationRunner', () => {
  let runner: SimulationRunner;
  let mockMapSolver: IMapSolver;
  let mockPresenter: IResultPresenter;
  let mockResult: ISimulationResult;
  let mockSuccessResult: Result<ISimulationResult, SimulationError>;

  beforeEach(() => {
    mockResult = {
      letters: ['A', 'B', 'C'],
      path: ['@', '-', 'A', '-', 'B', '-', 'C', '-', 'x'],
    };

    mockSuccessResult = { success: true, value: mockResult };

    mockMapSolver = {
      simulate: vi.fn().mockResolvedValue(mockSuccessResult),
      simulateWithoutDisplay: vi.fn().mockResolvedValue(mockSuccessResult),
      getCurrentPosition: vi.fn().mockReturnValue({ x: 0, y: 0 }),
      getResult: vi.fn().mockReturnValue(mockResult),
    };

    mockPresenter = {
      displaySingleResult: vi.fn(),
      displayAllResults: vi.fn(),
      displayError: vi.fn(),
      displayProgress: vi.fn(),
    };

    runner = new SimulationRunner(mockMapSolver, mockPresenter);
  });

  describe('runSingle', () => {
    it('should run simulation with display when displaySimulation is true', async () => {
      await runner.runSingle('test.txt', true);

      expect(mockMapSolver.simulate).toHaveBeenCalledWith('test.txt');
      expect(mockMapSolver.simulateWithoutDisplay).not.toHaveBeenCalled();
    });

    it('should run simulation without display when displaySimulation is false', async () => {
      await runner.runSingle('test.txt', false);

      expect(mockMapSolver.simulateWithoutDisplay).toHaveBeenCalledWith(
        'test.txt',
      );
      expect(mockMapSolver.simulate).not.toHaveBeenCalled();
    });

    it('should call presenter to display result on success', async () => {
      await runner.runSingle('test.txt', false);

      expect(mockPresenter.displaySingleResult).toHaveBeenCalledWith(
        'test.txt',
        mockResult,
      );
    });

    it('should return success result with simulation result', async () => {
      const result = await runner.runSingle('test.txt', false);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toBe(mockResult);
      }
    });

    it('should return error result when simulation fails', async () => {
      const mockError: SimulationError = {
        type: 'STUCK',
        position: { x: 3, y: 5 },
        message: 'Stuck at [3, 5]',
      };
      mockMapSolver.simulateWithoutDisplay = vi
        .fn()
        .mockResolvedValue({ success: false, error: mockError });

      const result = await runner.runSingle('test.txt', false);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe(mockError);
      }
      expect(mockPresenter.displaySingleResult).not.toHaveBeenCalled();
    });
  });

  describe('runAll', () => {
    it('should run simulation for all map files', async () => {
      await runner.runAll();

      expect(mockMapSolver.simulateWithoutDisplay).toHaveBeenCalledWith(
        'map1.txt',
      );
      expect(mockMapSolver.simulateWithoutDisplay).toHaveBeenCalledWith(
        'map2.txt',
      );
      expect(mockMapSolver.simulateWithoutDisplay).toHaveBeenCalledTimes(2);
    });

    it('should display progress for each map', async () => {
      await runner.runAll();

      expect(mockPresenter.displayProgress).toHaveBeenCalledWith(
        1,
        2,
        'map1.txt',
      );
      expect(mockPresenter.displayProgress).toHaveBeenCalledWith(
        2,
        2,
        'map2.txt',
      );
    });

    it('should call presenter to display all results', async () => {
      await runner.runAll();

      expect(mockPresenter.displayAllResults).toHaveBeenCalled();
      const calledWith = (mockPresenter.displayAllResults as Mock).mock
        .calls[0][0] as SimulationResultMap;
      expect(calledWith.size).toBe(2);
      expect(calledWith.has('map1.txt')).toBe(true);
      expect(calledWith.has('map2.txt')).toBe(true);
    });

    it('should return map of all results', async () => {
      const results = await runner.runAll();

      expect(results.size).toBe(2);
      const result1 = results.get('map1.txt');
      const result2 = results.get('map2.txt');
      expect(result1?.success).toBe(true);
      expect(result2?.success).toBe(true);
    });

    it('should continue processing other maps when one fails', async () => {
      const mockError: SimulationError = {
        type: 'STUCK',
        position: { x: 3, y: 5 },
        message: 'Stuck at [3, 5]',
      };
      mockMapSolver.simulateWithoutDisplay = vi
        .fn()
        .mockResolvedValueOnce({ success: false, error: mockError })
        .mockResolvedValueOnce(mockSuccessResult);

      const results = await runner.runAll();

      expect(results.size).toBe(2);
      const result1 = results.get('map1.txt');
      const result2 = results.get('map2.txt');
      expect(result1?.success).toBe(false);
      expect(result2?.success).toBe(true);
    });
  });
});
