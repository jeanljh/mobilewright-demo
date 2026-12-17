import type { FastifyInstance } from 'fastify';
import { auth, fail, toPublicUser } from '../http';

export function authRoutes(app: FastifyInstance) {
  app.post<{ Body: { email?: string; password?: string } }>('/auth/login', async (req, reply) => {
    const { email = '', password = '' } = req.body ?? {};
    const user = req.tenant.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      return fail(reply, 401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
    }
    if (user.locked) {
      return fail(reply, 423, 'ACCOUNT_LOCKED', 'This account is locked. Contact your supervisor.');
    }
    return { token: req.tenant.issueToken(user.id), user: toPublicUser(user) };
  });

  app.get('/me', { preHandler: auth() }, async req => toPublicUser(req.user));
}
