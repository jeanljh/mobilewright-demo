import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Role, User } from '../../shared/apiTypes';
import type { StoredUser } from './seed';
import type { JournalEntry, TenantState } from './state';

declare module 'fastify' {
  interface FastifyRequest {
    tenant: TenantState;
    user: StoredUser;
    entry?: JournalEntry;
    emptyScenario: boolean;
    dropResponse: boolean;
  }
}

export const fail = (reply: FastifyReply, status: number, code: string, message: string) =>
  reply.code(status).send({ code, message });

export const notFound = (reply: FastifyReply, what: string) =>
  fail(reply, 404, 'NOT_FOUND', `${what} not found`);

export const toPublicUser = ({ password: _password, locked: _locked, ...user }: StoredUser): User => user;

export const tenantId = (req: FastifyRequest) => {
  const header = req.headers['x-tenant'];
  return (Array.isArray(header) ? header[0] : header) || 'default';
};

/** Route hook: needs a signed-in user, optionally with a given role. */
export const auth = (role?: Role) => async (req: FastifyRequest, reply: FastifyReply) => {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const user = req.tenant.users.find(u => u.id === req.tenant.tokens.get(token));
  if (!user) {
    return fail(reply, 401, 'UNAUTHORIZED', 'Sign in required');
  }
  if (role && user.role !== role) {
    return fail(reply, 403, 'FORBIDDEN', `Only a ${role} can do this`);
  }
  req.user = user;
};
