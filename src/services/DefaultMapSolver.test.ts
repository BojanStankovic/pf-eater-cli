import 'reflect-metadata';
import { describe, it, expect, beforeEach } from 'vitest';
import { container } from '@/di/container';
import { type MapSolver } from '@/interfaces/MapSolver';

describe('MapSolver', () => {
  let solver: MapSolver;

  beforeEach(() => {
    solver = container.resolve<MapSolver>('MapSolver');
  });

  describe('simulateWithoutDisplay', () => {
    describe('Valid Maps', () => {
      it('should solve basic example map correctly (valid_map_01.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_01.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('ACB');
          expect(result.value.path.join('')).toBe('@---A---+|C|+---+|+-B-x');
        }
      });

      it('should go straight through intersections (valid_map_02.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_02.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('ABCD');
          expect(result.value.path.join('')).toBe(
            '@|A+---B--+|+--C-+|-||+---D--+|x'
          );
        }
      });

      it('should collect letters found on turns (valid_map_03.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_03.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('ACB');
          expect(result.value.path.join('')).toBe('@---A---+|||C---+|+-B-x');
        }
      });

      it('should not collect the same letter from the same location twice (valid_map_04.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_04.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('GOONIES');
          expect(result.value.path.join('')).toBe(
            '@-G-O-+|+-+|O||+-O-N-+|I|+-+|+-I-+|ES|x'
          );
        }
      });

      it('should keep direction even in compact space (valid_map_05.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_05.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('BLAH');
          expect(result.value.path.join('')).toBe('@B+++B|+-L-+A+++A-+Hx');
        }
      });

      it('should ignore stuff after end of path (valid_map_06.txt)', async () => {
        const result = await solver.simulateWithoutDisplay('valid_map_06.txt');

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.value.letters.join('')).toBe('AB');
          expect(result.value.path.join('')).toBe('@-A--+|+-B--x');
        }
      });
    });

    describe('Invalid Maps', () => {
      it('should return error for missing start character (invalid_map_01.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_01.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should return error for missing end character (invalid_map_02.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_02.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should return error for multiple starts - inline (invalid_map_03.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_03.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should return error for multiple starts - separate (invalid_map_04.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_04.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should return error for multiple starts (invalid_map_05.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_05.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should return error for fork in path (invalid_map_06.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_06.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          // Fork in path causes branching at a turn
          expect(result.error.type).toBe('STUCK');
          expect(result.error.message).toContain('branching');
        }
      });

      it('should return error for broken path (invalid_map_07.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_07.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('STUCK');
        }
      });

      it('should return error for multiple starting paths (invalid_map_08.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_08.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('STUCK');
          expect(result.error.message).toContain('branching');
        }
      });

      it('should return error for fake turn (invalid_map_09.txt)', async () => {
        const result =
          await solver.simulateWithoutDisplay('invalid_map_09.txt');

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('STUCK');
        }
      });
    });

    describe('Edge Cases', () => {
      it('should handle file not found error gracefully', async () => {
        const result = await solver.simulateWithoutDisplay(
          'nonexistent_map.txt'
        );

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.type).toBe('MAP_ERROR');
        }
      });

      it('should reset state between simulations', async () => {
        const result1 = await solver.simulateWithoutDisplay('valid_map_01.txt');
        expect(result1.success).toBe(true);

        const result2 = await solver.simulateWithoutDisplay('valid_map_02.txt');
        expect(result2.success).toBe(true);
        if (result2.success) {
          expect(result2.value.letters.join('')).toBe('ABCD');
        }
      });
    });
  });

  describe('getCurrentPosition', () => {
    it('should return initial position before simulation', () => {
      const position = solver.getCurrentPosition();
      expect(position).toEqual({ x: -1, y: -1 });
    });
  });

  describe('getResult', () => {
    it('should return empty result before simulation', () => {
      const result = solver.getResult();
      expect(result.letters).toEqual([]);
      expect(result.path).toEqual([]);
    });
  });
});
