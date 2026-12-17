import type { FastifyInstance, InjectOptions } from 'fastify';
import { buildServer } from '../src/app';
import { seedInspectionData } from '../src/seed';

let app: FastifyInstance;
let token: string;
let base: string;

const headers = () => ({ 'x-tenant': 't1', authorization: `Bearer ${token}` });

const call = (options: InjectOptions) => app.inject({ headers: headers(), ...options });

const submission = (patch: object = {}) => ({
  clientId: 'c-1',
  workOrderId: 'WO-103',
  baseVersion: 1,
  data: seedInspectionData(),
  ...patch,
});

const post = (url: string, body: unknown) =>
  fetch(`${base}${url}`, {
    method: 'POST',
    headers: { ...headers(), 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(async () => {
  app = buildServer();
  base = await app.listen({ port: 0, host: '127.0.0.1' });
  const session = await app.inject({
    method: 'POST',
    url: '/__admin/sessions',
    headers: { 'x-tenant': 't1' },
    payload: { email: 'tech@windcheck.test' },
  });
  token = session.json().token;
});

afterEach(() => app.close());

it('stores a retried submission once', async () => {
  const first = await call({ method: 'POST', url: '/inspections', payload: submission() });
  const retry = await call({ method: 'POST', url: '/inspections', payload: submission() });

  expect(first.statusCode).toBe(201);
  expect(retry.statusCode).toBe(200);
  expect(retry.json().id).toBe(first.json().id);
});

it('rejects a submission based on an older version, unless told to overwrite', async () => {
  await call({ method: 'PATCH', url: '/__admin/work-orders/WO-103', payload: { priority: 'high' } });

  const stale = await call({ method: 'POST', url: '/inspections', payload: submission() });
  expect(stale.statusCode).toBe(409);
  expect(stale.json().workOrder.version).toBe(2);

  const forced = await call({
    method: 'POST',
    url: '/inspections',
    payload: submission({ overwrite: true }),
  });
  expect(forced.statusCode).toBe(201);
});

it('keeps tenants apart', async () => {
  await call({ method: 'POST', url: '/inspections', payload: submission() });
  const other = await app.inject({ url: '/__admin/work-orders/WO-103', headers: { 'x-tenant': 't2' } });

  expect(other.json().status).toBe('in_progress');
});

it('saves the data when it drops the reply', async () => {
  await call({
    method: 'POST',
    url: '/__admin/scenarios',
    payload: { route: 'POST /inspections', scenario: { type: 'drop-response', times: 1 } },
  });

  await expect(post('/inspections', submission())).rejects.toThrow('fetch failed');

  const stored = await call({ url: '/__admin/inspections?workOrderId=WO-103' });
  expect(stored.json()).toHaveLength(1);
  expect((await post('/inspections', submission())).status).toBe(200);
});

it('saves nothing while offline, and records the attempt', async () => {
  await call({
    method: 'POST',
    url: '/__admin/scenarios',
    payload: { route: '*', scenario: { type: 'offline' } },
  });

  await expect(post('/inspections', submission())).rejects.toThrow('fetch failed');
  await expect(post('/inspections', submission())).rejects.toThrow('fetch failed');

  const attempts = await call({ url: '/__admin/requests?route=POST%20%2Finspections' });
  expect(attempts.json()).toHaveLength(2);
  const stored = await call({ url: '/__admin/inspections?workOrderId=WO-103' });
  expect(stored.json()).toHaveLength(0);
});

it('requires a reason to reject, and reopens the work order with it', async () => {
  const session = await call({
    method: 'POST',
    url: '/__admin/sessions',
    payload: { email: 'supervisor@windcheck.test' },
  });
  token = session.json().token;

  const bare = await call({ method: 'POST', url: '/inspections/IN-1/reject', payload: {} });
  expect(bare.statusCode).toBe(400);

  await call({ method: 'POST', url: '/inspections/IN-1/reject', payload: { reason: 'Photo missing' } });
  const order = await call({ url: '/__admin/work-orders/WO-104' });
  expect(order.json()).toMatchObject({ status: 'rejected', rejectionReason: 'Photo missing' });
});
