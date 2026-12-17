// What the tests use to set up data and to check what the app sent.
import type { FastifyInstance } from 'fastify';
import type { Inspection, WorkOrder } from '../../../shared/apiTypes';
import { fail, notFound, tenantId, toPublicUser } from '../http';
import type { Scenario } from '../scenarios';
import { seedInspectionData } from '../seed';
import type { TenantRegistry } from '../state';

export function adminRoutes(app: FastifyInstance, tenants: TenantRegistry) {
  app.post('/__admin/reset', async req => {
    tenants.reset(tenantId(req));
    return { ok: true };
  });

  app.post<{ Body: { email: string } }>('/__admin/sessions', async (req, reply) => {
    const user = req.tenant.users.find(u => u.email === req.body.email);
    return user
      ? { token: req.tenant.issueToken(user.id), user: toPublicUser(user) }
      : notFound(reply, 'User');
  });

  app.delete('/__admin/sessions', async req => {
    req.tenant.tokens.clear();
    return { ok: true };
  });

  app.post<{ Body: Partial<WorkOrder> }>('/__admin/work-orders', async req => {
    const order: WorkOrder = {
      id: req.tenant.nextWorkOrderId(),
      title: 'Blade inspection',
      turbine: { code: 'WT-30', site: 'Whitelee', latitude: 55.6867, longitude: -4.2733 },
      priority: 'medium',
      status: 'assigned',
      assigneeId: 'u-tech',
      version: 1,
      ...req.body,
    };
    req.tenant.workOrders.unshift(order);
    return order;
  });

  app.get<{ Params: { id: string } }>(
    '/__admin/work-orders/:id',
    async (req, reply) => req.tenant.findOrder(req.params.id) ?? notFound(reply, 'Work order'),
  );

  app.patch<{ Params: { id: string }; Body: Partial<WorkOrder> }>(
    '/__admin/work-orders/:id',
    async (req, reply) => {
      const order = req.tenant.findOrder(req.params.id);
      if (!order) {
        return notFound(reply, 'Work order');
      }
      Object.assign(order, req.body, { version: order.version + 1 });
      return order;
    },
  );

  app.post<{ Body: { workOrderId: string } }>('/__admin/inspections', async (req, reply) => {
    const order = req.tenant.findOrder(req.body.workOrderId);
    if (!order) {
      return fail(reply, 404, 'NOT_FOUND', 'Work order not found');
    }
    const id = req.tenant.nextInspectionId();
    const inspection: Inspection = {
      id,
      clientId: `seed-${id}`,
      workOrderId: order.id,
      submittedBy: order.assigneeId,
      submittedAt: new Date().toISOString(),
      status: 'submitted',
      data: seedInspectionData(),
    };
    req.tenant.inspections.push(inspection);
    order.status = 'submitted';
    order.version += 1;
    return inspection;
  });

  app.get<{ Querystring: { workOrderId?: string } }>('/__admin/inspections', async req =>
    req.tenant.inspections.filter(i => !req.query.workOrderId || i.workOrderId === req.query.workOrderId),
  );

  app.post<{ Body: { route: string; scenario: Scenario } }>('/__admin/scenarios', async req =>
    req.tenant.scenarios.set(req.body.route, req.body.scenario),
  );

  app.delete('/__admin/scenarios', async req => {
    req.tenant.scenarios.clear();
    return { ok: true };
  });

  app.get<{ Querystring: { route?: string } }>('/__admin/requests', async req =>
    req.tenant.journal.filter(entry => !req.query.route || entry.route === req.query.route),
  );
}
