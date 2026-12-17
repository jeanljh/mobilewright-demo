import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Inspection, InspectionSubmission, InspectionWithOrder } from '../../../shared/apiTypes';
import { auth, fail, notFound } from '../http';
import type { TenantState } from '../state';

const withOrder = (tenant: TenantState, inspection: Inspection): InspectionWithOrder => ({
  ...inspection,
  workOrder: tenant.findOrder(inspection.workOrderId)!,
  technician: tenant.users.find(u => u.id === inspection.submittedBy)?.name ?? 'Unknown',
});

type DecisionRoute = { Params: { id: string }; Body: { reason?: string } | null };

const decide =
  (status: 'approved' | 'rejected') => async (req: FastifyRequest<DecisionRoute>, reply: FastifyReply) => {
    const inspection = req.tenant.findInspection(req.params.id);
    if (!inspection) {
      return notFound(reply, 'Inspection');
    }
    if (inspection.status !== 'submitted') {
      return fail(reply, 409, 'ALREADY_DECIDED', `Already ${inspection.status}`);
    }
    const reason = req.body?.reason?.trim();
    if (status === 'rejected' && !reason) {
      return fail(reply, 400, 'REASON_REQUIRED', 'Give a reason for rejecting');
    }
    const order = req.tenant.findOrder(inspection.workOrderId)!;
    inspection.status = status;
    order.status = status;
    order.version += 1;
    if (status === 'rejected') {
      inspection.rejectionReason = reason;
      order.rejectionReason = reason;
    }
    return inspection;
  };

export function inspectionRoutes(app: FastifyInstance) {
  app.post<{ Body: InspectionSubmission }>(
    '/inspections',
    { preHandler: auth('technician') },
    async (req, reply) => {
      const { clientId, workOrderId, baseVersion, overwrite, data } = req.body ?? {};
      if (!clientId || !workOrderId || !data) {
        return fail(reply, 400, 'INVALID', 'clientId, workOrderId and data are required');
      }
      // A retry of something already stored. Answer before the version check, because
      // storing it the first time moved the version on.
      const stored = req.tenant.inspections.find(i => i.clientId === clientId);
      if (stored) {
        return stored;
      }
      const order = req.tenant.findOrder(workOrderId);
      if (!order) {
        return notFound(reply, 'Work order');
      }
      if (!overwrite && order.version !== baseVersion) {
        return reply.code(409).send({
          code: 'VERSION_CONFLICT',
          message: 'This work order changed while you were working on it.',
          workOrder: order,
        });
      }
      const inspection: Inspection = {
        id: req.tenant.nextInspectionId(),
        clientId,
        workOrderId,
        submittedBy: req.user.id,
        submittedAt: new Date().toISOString(),
        status: 'submitted',
        data,
      };
      req.tenant.inspections.push(inspection);
      order.status = 'submitted';
      order.version += 1;
      delete order.draft;
      delete order.rejectionReason;
      return reply.code(201).send(inspection);
    },
  );

  app.get('/inspections', { preHandler: auth('supervisor') }, async req =>
    req.tenant.inspections.filter(i => i.status === 'submitted').map(i => withOrder(req.tenant, i)),
  );

  app.get<{ Params: { id: string } }>(
    '/inspections/:id',
    { preHandler: auth('supervisor') },
    async (req, reply) => {
      const inspection = req.tenant.findInspection(req.params.id);
      return inspection ? withOrder(req.tenant, inspection) : notFound(reply, 'Inspection');
    },
  );

  app.post<DecisionRoute>('/inspections/:id/approve', { preHandler: auth('supervisor') }, decide('approved'));
  app.post<DecisionRoute>('/inspections/:id/reject', { preHandler: auth('supervisor') }, decide('rejected'));
}
