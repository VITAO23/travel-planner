import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(422).json({ message: 'Confira os campos informados.', issues: error.flatten() });
    return;
  }
  if (error instanceof AppError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({ message: 'Não foi possível cadastrar com os dados informados.' });
      return;
    }
    if (error.code === 'P2025') {
      res.status(404).json({ message: 'Registro não encontrado.' });
      return;
    }
  }
  if (error && typeof error === 'object' && error.type === 'entity.too.large') {
    res.status(413).json({ message: 'Solicitação muito grande. Limite: 64 KB.' });
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ message: 'JSON inválido.' });
    return;
  }
  console.error('request_failed', { type: error instanceof Error ? error.name : 'unknown' });
  res.status(500).json({ message: 'Não foi possível concluir a solicitação. Tente novamente.' });
};
