import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { fail } from '../types';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json(fail('Validation error', err.errors.map(e => e.message)));
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  console.error('[ERROR]', err);
  return res.status(500).json(fail(message));
}
