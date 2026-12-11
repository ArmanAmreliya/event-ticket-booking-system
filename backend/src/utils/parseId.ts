import { AppError } from '../app';

/**
 * Parses and validates a route parameter as a positive integer ID.
 */
export function parsePositiveId(rawId: string | string[], label = 'ID'): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}
