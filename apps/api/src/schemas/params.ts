import { z } from 'zod';
export const resourceId = (value: unknown) => z.uuid().parse(value);
export const resourceKind = (value: unknown) =>
  z.enum(['activities', 'expenses', 'reservations']).parse(value);
