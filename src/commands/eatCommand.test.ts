import { describe, it, expect } from 'vitest';
import { validateOptions, type EatCommandOptions } from './eatCommand';

describe('eatCommand', () => {
  describe('validateOptions', () => {
    it('should return error when both --map and --all are specified', () => {
      const options: EatCommandOptions = {
        map: 'test.txt',
        all: true,
      };

      const result = validateOptions(options);

      expect(result).toEqual({
        valid: false,
        error:
          'Options --map and --all are mutually exclusive. Please use only one.',
      });
    });

    it('should return error when neither --map nor --all is specified', () => {
      const options: EatCommandOptions = {};

      const result = validateOptions(options);

      expect(result).toEqual({
        valid: false,
        error: 'Either --map <fileName> or --all must be specified.',
      });
    });

    it('should return error when --display is used with --all', () => {
      const options: EatCommandOptions = {
        all: true,
        display: true,
      };

      const result = validateOptions(options);

      expect(result).toEqual({
        valid: false,
        error:
          'Option --display cannot be used with --all. Display mode is only available for single map simulation.',
      });
    });

    it('should return valid result when only --map is specified', () => {
      const options: EatCommandOptions = {
        map: 'test.txt',
      };

      const result = validateOptions(options);

      expect(result).toEqual({ valid: true });
    });

    it('should return valid result when only --all is specified', () => {
      const options: EatCommandOptions = {
        all: true,
      };

      const result = validateOptions(options);

      expect(result).toEqual({ valid: true });
    });

    it('should return valid result when --map is used with --display', () => {
      const options: EatCommandOptions = {
        map: 'test.txt',
        display: true,
      };

      const result = validateOptions(options);

      expect(result).toEqual({ valid: true });
    });

    it('should return valid result when --map is specified without --display', () => {
      const options: EatCommandOptions = {
        map: 'test.txt',
        display: false,
      };

      const result = validateOptions(options);

      expect(result).toEqual({ valid: true });
    });
  });
});
