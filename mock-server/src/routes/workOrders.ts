import type { FastifyInstance } from 'fastify';
import { auth, notFound } from '../http';

export function workOrderRoutes(app: FastifyInstance) {
  app.get('/work-orders', { preHandler: auth() }, async req => {
    if (req.emptyScenario) {
      return [];
    }
    const { user } = req;
    return req.tenant.workOrders.filter(o => user.role === 'supervisor' || o.assigneeId === user.id);
  });

  app.get<{ Params: { id: string } }>(
    '/work-orders/:id',
    { preHandler: auth() },
    async (req, reply) => req.tenant.findOrder(req.params.id) ?? notFound(reply, 'Work order'),
  );

  app.post<{ Params: { id: string } }>(
    '/work-orders/:id/check-in',
    { preHandler: auth('technician') },
    async (req, reply) => {
      const order = req.tenant.findOrder(req.params.id);
      if (!order) {
        return notFound(reply, 'Work order');
      }
      order.checkedInAt = new Date().toISOString();
      if (order.status === 'assigned') {
        order.status = 'in_progress';
      }
      return order;
    },
  );

  app.post<{ Params: { id: string } }>(
    '/work-orders/:id/briefing',
    { preHandler: auth('technician') },
    async (req, reply) => {
      const order = req.tenant.findOrder(req.params.id);
      if (!order) {
        return notFound(reply, 'Work order');
      }
      order.briefingPassedAt = new Date().toISOString();
      return order;
    },
  );
}
