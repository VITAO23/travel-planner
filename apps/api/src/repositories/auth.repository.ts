import { db } from '../config/database.js';
export const authRepository = {
  byEmail: (email: string) => db.user.findUnique({ where: { email } }),
  create: (data: { name: string; email: string; passwordHash: string }) => db.user.create({ data }),
  profile: (id: string) =>
    db.user.findUniqueOrThrow({ where: { id }, select: { id: true, name: true, email: true } }),
  update: (id: string, name: string) =>
    db.user.update({
      where: { id },
      data: { name },
      select: { id: true, name: true, email: true },
    }),
  session: (userId: string, expiresAt: Date) => db.session.create({ data: { userId, expiresAt } }),
  getSession: (id: string) =>
    db.session.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    }),
  revoke: (id: string) => db.session.deleteMany({ where: { id } }),
  async resetToken(userId: string, tokenHash: string, expiresAt: Date) {
    await db.$transaction([
      db.passwordReset.deleteMany({ where: { userId } }),
      db.passwordReset.create({ data: { userId, tokenHash, expiresAt } }),
    ]);
  },
  async resetPassword(tokenHash: string, passwordHash: string) {
    return db.$transaction(async (tx) => {
      const token = await tx.passwordReset.findUnique({ where: { tokenHash } });
      if (!token || token.expiresAt <= new Date()) return false;
      const used = await tx.passwordReset.deleteMany({
        where: { id: token.id, expiresAt: { gt: new Date() } },
      });
      if (used.count !== 1) return false;
      await tx.user.update({ where: { id: token.userId }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: token.userId } });
      await tx.passwordReset.deleteMany({ where: { userId: token.userId } });
      return true;
    });
  },
};
