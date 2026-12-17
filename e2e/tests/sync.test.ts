// Checks the server as well as the screen: "Synced" means little if the server got two copies.
import type { AppScreens } from '../fixtures/test';
import { expect, test } from '../fixtures/test';
import { aDraft, readyToInspect, STEP } from '../support/builders';
import type { MockApi } from '../support/MockApi';

/** Opens a work order whose wizard needs only a signature. */
async function openAtSignOff(ui: AppScreens, api: MockApi) {
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.signOff })));
  await ui.inspection.open(order.id);
  return order.id;
}

test('waits while offline and sends when the connection returns @smoke', async ({ technician, api }) => {
  const id = await openAtSignOff(technician, api);
  await api.setScenario('*', { type: 'offline' });

  await technician.inspection.signAndSubmit();

  await expect(technician.syncQueue.status(id)).toHaveText('Waiting to send', { timeout: 20_000 });
  await expect(technician.syncQueue.message(id)).toContainText('No connection');
  expect(await api.inspectionsFor(id)).toHaveLength(0);

  await api.clearScenarios();
  await technician.syncQueue.syncNow.tap();

  await expect(technician.syncQueue.status(id)).toHaveText('Synced');
  expect(await api.inspectionsFor(id)).toHaveLength(1);
});

test('does not submit twice when the reply is lost @regression', async ({ technician, api }) => {
  const id = await openAtSignOff(technician, api);
  await api.setScenario('POST /inspections', { type: 'drop-response', times: 1 });

  await technician.inspection.signAndSubmit();

  await expect(technician.syncQueue.status(id)).toHaveText('Synced');
  await expect.poll(async () => (await api.requests('POST /inspections')).length).toBe(2);
  expect(await api.inspectionsFor(id)).toHaveLength(1);
});

test('sends what was queued after an app restart @regression', async ({ technician, session, api }) => {
  const id = await openAtSignOff(technician, api);
  await api.setScenario('*', { type: 'offline' });
  await technician.inspection.signAndSubmit();
  await expect(technician.syncQueue.status(id)).toHaveText('Waiting to send', { timeout: 20_000 });

  await session.restart(() => api.clearScenarios()); // the connection is back when it reopens

  await expect.poll(async () => (await api.inspectionsFor(id)).length, { timeout: 20_000 }).toBe(1);
  await expect(technician.workOrders.title).toBeVisible();
  await technician.syncQueue.open();
  await expect(technician.syncQueue.status(id)).toHaveText('Synced');
});

test('a server error can be retried @regression', async ({ technician, api }) => {
  const id = await openAtSignOff(technician, api);
  await api.setScenario('POST /inspections', {
    type: 'error',
    status: 500,
    message: 'Database is busy',
    times: 1,
  });

  await technician.inspection.signAndSubmit();
  await expect(technician.syncQueue.status(id)).toHaveText('Failed');
  await expect(technician.syncQueue.message(id)).toHaveText('Database is busy');

  await technician.syncQueue.syncNow.tap();

  await expect(technician.syncQueue.status(id)).toHaveText('Synced');
});

test.describe('when the work order changed during the inspection', () => {
  test('"Keep mine" sends the inspection anyway @regression', async ({ technician, api }) => {
    const id = await openAtSignOff(technician, api);
    await api.updateWorkOrder(id, { priority: 'high' });
    await technician.inspection.signAndSubmit();
    await expect(technician.syncQueue.status(id)).toHaveText('Conflict');
    expect(await api.inspectionsFor(id)).toHaveLength(0);

    await technician.syncQueue.keepMine(id).tap();

    await expect(technician.syncQueue.status(id)).toHaveText('Synced');
    expect((await api.workOrder(id)).status).toBe('submitted');
  });

  test('"Use server version" discards it @regression', async ({ technician, api }) => {
    const id = await openAtSignOff(technician, api);
    await api.updateWorkOrder(id, { priority: 'high' });
    await technician.inspection.signAndSubmit();
    await expect(technician.syncQueue.status(id)).toHaveText('Conflict');

    await technician.syncQueue.useServer(id).tap();

    await expect(technician.syncQueue.empty).toBeVisible();
    expect(await api.inspectionsFor(id)).toHaveLength(0);
    expect((await api.workOrder(id)).status).toBe('in_progress');
  });
});
