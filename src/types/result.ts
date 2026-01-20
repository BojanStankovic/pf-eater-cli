export type Result<T, E> =
  | { success: true; value: T }
  | { success: false; error: E };

export const Ok = <T, E>(value: T): Result<T, E> => ({
  success: true,
  value,
});

export const Err = <T, E>(error: E): Result<T, E> => ({
  success: false,
  error,
});

export const isOk = <T, E>(
  result: Result<T, E>
): result is { success: true; value: T } => result.success;

export const isErr = <T, E>(
  result: Result<T, E>
): result is { success: false; error: E } => !result.success;
