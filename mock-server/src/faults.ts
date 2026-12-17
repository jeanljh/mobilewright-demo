import type { FastifyInstance } from 'fastify';
import { fail } from './http';
import { routeKey } from './scenarios';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Admin calls, the health check and the briefing page are never recorded or faulted.
const isUntracked = (url: string) =>
  url.startsWith('/__admin') || url === '/health' || url.startsWith('/briefing');

const redact = (body: unknown): unknown =>
  body && typeof body === 'object' && 'password' in body ? { ...body, password: '***' } : body;

/** Records every request, and applies whatever fault a test has asked for. */
export function registerFaults(app: FastifyInstance) {
  app.addHook('preHandler', async (req, reply) => {
    if (isUntracked(req.url)) {
      return;
    }
    const route = routeKey(req.method, req.routeOptions.url ?? req.url);
    // Recorded before any fault, so tests can count attempts that never got a reply.
    req.entry = {
      method: req.method,
      url: req.url,
      route,
      body: redact(req.body),
      at: new Date().toISOString(),
    };
    req.tenant.journal.push(req.entry);

    const scenario = req.tenant.scenarios.take(route);
    switch (scenario?.type) {
      case 'latency':
        await sleep(scenario.delayMs);
        return;
      case 'empty':
        req.emptyScenario = true;
        return;
      case 'drop-response':
        req.dropResponse = true;
        return;
      case 'network':
      case 'offline':
        reply.hijack();
        req.raw.socket.destroy();
        return reply;
      case 'flaky':
        return fail(reply, scenario.status ?? 503, 'FLAKY', 'Injected transient failure');
      case 'error':
        return fail(
          reply,
          scenario.status,
          scenario.code ?? 'INJECTED_ERROR',
          scenario.message ?? 'Injected failure',
        );
    }
  });

  app.addHook('onSend', async (req, reply, payload) => {
    // Never keep a connection open: the HTTP client would quietly resend a lost request
    // on it, hiding the failures the tests are after.
    reply.header('connection', 'close');
    if (req.entry) {
      req.entry.status = reply.statusCode;
    }
    if (req.dropResponse) {
      req.raw.socket.destroy();
    }
    return payload;
  });
}
