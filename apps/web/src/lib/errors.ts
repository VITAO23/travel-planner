import { ZodError } from 'zod';
export function errorMessage(error: unknown) {
  return error instanceof ZodError
    ? error.issues.map((issue) => issue.message).join(' ')
    : error instanceof Error
      ? error.message
      : 'Não foi possível concluir a operação.';
}
