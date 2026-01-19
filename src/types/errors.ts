export type FileError =
  | { type: 'FILE_NOT_FOUND'; fileName: string; message: string }
  | { type: 'FILE_EMPTY'; fileName: string; message: string }
  | { type: 'INVALID_FILE_TYPE'; fileName: string; message: string };

export type ValidationError = {
  type: 'VALIDATION_ERROR';
  details: string[];
  message: string;
};

export type SimulationError =
  | { type: 'STUCK'; position: { x: number; y: number }; message: string }
  | { type: 'MAP_ERROR'; error: FileError | ValidationError; message: string };

export type AppError = FileError | ValidationError | SimulationError;

export const createFileNotFoundError = (fileName: string): FileError => ({
  type: 'FILE_NOT_FOUND',
  fileName,
  message: `File not found`,
});

export const createFileEmptyError = (fileName: string): FileError => ({
  type: 'FILE_EMPTY',
  fileName,
  message: `File is empty`,
});

export const createInvalidFileTypeError = (fileName: string): FileError => ({
  type: 'INVALID_FILE_TYPE',
  fileName,
  message: `Invalid file type`,
});

export const createValidationError = (details: string[]): ValidationError => ({
  type: 'VALIDATION_ERROR',
  details,
  message: details.join('; '),
});

export const createStuckError = (
  x: number,
  y: number,
  reason?: string,
): SimulationError => ({
  type: 'STUCK',
  position: { x, y },
  message: reason
    ? `Stuck at [${x}, ${y}] due to ${reason}`
    : `Stuck at [${x}, ${y}]`,
});

export const createMapError = (
  error: FileError | ValidationError,
): SimulationError => ({
  type: 'MAP_ERROR',
  error,
  message: error.message,
});

export const getErrorMessage = (error: AppError): string => {
  return error.message;
};
