import Fastify, { FastifyInstance } from 'fastify';
import { briefingPage } from './briefingPage';
import { registerFaults } from './faults';
import { tenantId } from './http';
import { adminRoutes } from './routes/admin';
import { authRoutes } from './routes/auth';
import { inspectionRoutes } from './routes/inspections';
import { workOrderRoutes } from './routes/workOrders';
import type { StoredUser } from './seed';
import { TenantRegistry, TenantState } from './state';

export function buildServer({ logger = false }: { logger?: boolean } = {}): FastifyInstance {
  const app = Fastify({ logger, forceCloseConnections: true });
  const tenants = new TenantRegistry();

  app.decorateRequest('tenant', null as unknown as TenantState);
  app.decorateRequest('user', null as unknown as StoredUser);
  app.decorateRequest('entry', undefined);
  app.decorateRequest('emptyScenario', false);
  app.decorateRequest('dropResponse', false);

  app.addHook('onRequest', async req => {
    req.tenant = tenants.get(tenantId(req));
  });
  registerFaults(app);

  app.get('/health', async () => ({ ok: true, service: 'windcheck-mock', tenants: tenants.count() }));
  app.get('/briefing', async (_req, reply) => reply.type('text/html; charset=utf-8').send(briefingPage));

  authRoutes(app);
  workOrderRoutes(app);
  inspectionRoutes(app);
  adminRoutes(app, tenants);

  return app;
}
