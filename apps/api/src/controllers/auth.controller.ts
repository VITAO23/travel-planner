import type { RequestHandler, Response } from 'express';
import {
  registerSchema,
  loginSchema,
  forgotSchema,
  resetSchema,
  profileSchema,
} from '@travel/shared';
import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';
const options = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/api',
};
function cookie(res: Response, token: string) {
  res.cookie('session', token, { ...options, maxAge: 7 * 86400000 });
}
export const register: RequestHandler = async (req, res) => {
  const result = await authService.register(registerSchema.parse(req.body));
  cookie(res, result.token);
  res.status(201).json(result.user);
};
export const login: RequestHandler = async (req, res) => {
  const result = await authService.login(loginSchema.parse(req.body));
  cookie(res, result.token);
  res.json(result.user);
};
export const logout: RequestHandler = async (_req, res) => {
  await authService.logout(res.locals.sessionId);
  res.clearCookie('session', options);
  res.status(204).end();
};
export const me: RequestHandler = (_req, res) => {
  res.json(res.locals.user);
};
export const profile: RequestHandler = async (req, res) => {
  res.json(await authService.updateProfile(res.locals.user.id, profileSchema.parse(req.body).name));
};
export const forgot: RequestHandler = async (req, res) => {
  await authService.forgot(forgotSchema.parse(req.body).email);
  res.json({ message: 'Se houver uma conta com esse e-mail, enviaremos as instruções.' });
};
export const reset: RequestHandler = async (req, res) => {
  const data = resetSchema.parse(req.body);
  await authService.reset(data.token, data.password);
  res.status(204).end();
};
