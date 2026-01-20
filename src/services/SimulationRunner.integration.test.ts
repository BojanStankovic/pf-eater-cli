import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { container } from '@/di/container';
import { type SimulationRunner } from '@/interfaces/SimulationRunner';

describe('SimulationRunner Integration', () => {
  let runner: SimulationRunner;
  let consoleSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    runner = container.resolve<SimulationRunner>('SimulationRunner');
    // Suppress console output during tests
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  describe('runSingle', () => {
    it('should run simulation for valid_map_01.txt and return correct result', async () => {
      const result = await runner.runSingle('valid_map_01.txt', false);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.letters.join('')).toBe('ACB');
        expect(result.value.path.join('')).toBe('@---A---+|C|+---+|+-B-x');
      }
    });

    it('should run simulation for valid_map_02.txt and return correct result', async () => {
      const result = await runner.runSingle('valid_map_02.txt', false);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.letters.join('')).toBe('ABCD');
      }
    });

    it('should run simulation for valid_map_04.txt (GOONIES)', async () => {
      const result = await runner.runSingle('valid_map_04.txt', false);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.letters.join('')).toBe('GOONIES');
      }
    });

    it('should return error for invalid map file', async () => {
      const result = await runner.runSingle('invalid_map_01.txt', false);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('MAP_ERROR');
      }
    });

    it('should return error for nonexistent file', async () => {
      const result = await runner.runSingle('nonexistent.txt', false);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('MAP_ERROR');
      }
    });

    it('should call presenter to display result on success', async () => {
      await runner.runSingle('valid_map_01.txt', false);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Simulation completed'),
      );
    });
  });

  describe('runAll', () => {
    it('should run simulations for all map files', async () => {
      const results = await runner.runAll();

      // Should have results for both valid and invalid maps
      expect(results.size).toBeGreaterThan(0);

      // Check that valid maps succeeded
      const validMap01Result = results.get('valid_map_01.txt');
      expect(validMap01Result).toBeDefined();
      expect(validMap01Result?.success).toBe(true);
    });

    it('should include both successful and failed results', async () => {
      const results = await runner.runAll();

      let successCount = 0;
      let failCount = 0;

      results.forEach((result) => {
        if (result.success) {
          successCount++;
        } else {
          failCount++;
        }
      });

      // Should have some successes (valid maps) and some failures (invalid maps)
      expect(successCount).toBeGreaterThan(0);
      expect(failCount).toBeGreaterThan(0);
    });

    it('should call presenter to display all results', async () => {
      await runner.runAll();

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Simulation Results'),
      );
    });
  });
});
