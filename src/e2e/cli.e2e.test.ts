import { describe, it, expect } from 'vitest';
import { runCLI } from './helpers/runCLI';

describe('CLI E2E', () => {
  describe('eat command - single map', () => {
    it('should run simulation for valid_map_01.txt successfully', async () => {
      const result = await runCLI(['eat', '--map', 'valid_map_01.txt']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('Simulation completed');
      expect(result.stdout).toContain('Letters collected: ACB');
      expect(result.stdout).toContain('Path taken:');
    }, 10000);

    it('should run simulation for valid_map_04.txt (GOONIES)', async () => {
      const result = await runCLI(['eat', '--map', 'valid_map_04.txt']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('Letters collected: GOONIES');
    }, 10000);
  });

  describe('eat command - all maps', () => {
    it('should run simulations for all maps', async () => {
      const result = await runCLI(['eat', '--all']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('Simulation Results:');
      expect(result.stdout).toContain('Summary:');
      // Should show some succeeded and some failed
      expect(result.stdout).toMatch(/\d+ succeeded/);
    }, 15000);
  });

  describe('eat command - error scenarios', () => {
    it('should fail when neither --map nor --all is specified', async () => {
      const result = await runCLI(['eat']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        'Either --map <fileName> or --all must be specified',
      );
    }, 10000);

    it('should fail when both --map and --all are specified', async () => {
      const result = await runCLI(['eat', '--map', 'test.txt', '--all']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain('mutually exclusive');
    }, 10000);

    it('should fail when --display is used with --all', async () => {
      const result = await runCLI(['eat', '--all', '--display']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        'Display mode is only available for single map',
      );
    }, 10000);

    it('should fail for file not found', async () => {
      const result = await runCLI(['eat', '--map', 'nonexistent.txt']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain('MAP_ERROR');
      expect(result.stderr).toContain('File not found');
    }, 10000);

    it('should fail for invalid file type', async () => {
      const result = await runCLI(['eat', '--map', 'test.json']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain('MAP_ERROR');
      expect(result.stderr).toContain('Invalid file type');
    }, 10000);

    it('should fail for invalid map (missing start)', async () => {
      const result = await runCLI(['eat', '--map', 'invalid_map_01.txt']);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain('MAP_ERROR');
    }, 10000);
  });

  describe('CLI help and version', () => {
    it('should show help with --help flag', async () => {
      const result = await runCLI(['--help']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('letter-eater');
      expect(result.stdout).toContain('eat');
    }, 10000);

    it('should show version with --version flag', async () => {
      const result = await runCLI(['--version']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('1.0.0');
    }, 10000);

    it('should show eat command help', async () => {
      const result = await runCLI(['eat', '--help']);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('--map');
      expect(result.stdout).toContain('--all');
      expect(result.stdout).toContain('--display');
    }, 10000);
  });
});
