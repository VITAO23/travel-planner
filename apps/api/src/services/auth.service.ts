import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { z } from 'zod';
import { registerSchema, loginSchema } from '@travel/shared';
import { env } from '../config/env.js';
import { authRepository as repo } from '../repositories/auth.repository.js';
import { AppError } from '../middlewares/errors.js';
import { mailService } from './mail.service.js';
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const dummyHash = bcrypt.hashSync('timing-equalization-password', 12);
export const authService = {
  logout: repo.revoke,
  updateProfile: repo.update,
  async register(input: z.infer<typeof registerSchema>) {
    const user = await repo.create({
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, 12),
    });
    return this.signIn(user.id);
  },
  async login(input: z.infer<typeof loginSchema>) {
    const user = await repo.byEmail(input.email);
    const valid = await bcrypt.compare(input.password, user?.passwordHash ?? dummyHash);
    if (!user || !valid) throw new AppError(401, 'E-mail ou senha incorretos.');
    return this.signIn(user.id);
  },
  async signIn(userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 86400000);
    const session = await repo.session(userId, expiresAt);
    const token = jwt.sign({ sid: session.id }, env.JWT_SECRET, {
      subject: userId,
      expiresIn: '7d',
      issuer: 'travel-planner',
      audience: 'travel-web',
      algorithm: 'HS256',
    });
    return { token, user: await repo.profile(userId) };
  },
  async forgot(email: string) {
    const user = await repo.byEmail(email);
    if (user) {
      const token = randomBytes(32).toString('hex');
      await repo.resetToken(user.id, hash(token), new Date(Date.now() + 30 * 60000));
      try {
        await mailService.reset(email, token);
      } catch {
        console.error('password_reset_delivery_failed');
      }
    }
  },
  async reset(token: string, password: string) {
    const success = await repo.resetPassword(hash(token), await bcrypt.hash(password, 12));
    if (!success) throw new AppError(400, 'O link expirou ou já foi utilizado. Solicite um novo.');
  },
};
