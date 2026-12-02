import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { authRepository } from '../repositories/auth.repository.js';
import { AppError } from './errors.js';
export const authenticate: RequestHandler = async (req, res, next) => {
  let claims;
  try {
    claims = jwt.verify(req.cookies?.session ?? '', env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'travel-planner',
      audience: 'travel-web',
    });
  } catch {
    throw new AppError(401, 'Entre na sua conta para continuar.');
  }
  const parsed = z.object({ sub: z.string().uuid(), sid: z.string().uuid() }).safeParse(claims);
  if (!parsed.success) throw new AppError(401, 'Sessão inválida.');
  const session = await authRepository.getSession(parsed.data.sid);
  if (!session || session.userId !== parsed.data.sub || session.expiresAt <= new Date())
    throw new AppError(401, 'Sua sessão expirou. Entre novamente.');
  res.locals.user = session.user;
  res.locals.sessionId = session.id;
  next();
};
export const csrf: RequestHandler = (req, _res, next) => {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    (req.get('X-Requested-With') !== 'TravelPlanner' ||
      (req.get('origin') && req.get('origin') !== env.APP_URL))
  )
    throw new AppError(403, 'Origem da solicitação não permitida.');
  next();
};
