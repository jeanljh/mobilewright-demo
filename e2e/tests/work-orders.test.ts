import { expect, test } from '../fixtures/test';

test('lists the work orders assigned to the technician @smoke', async ({ technician }) => {
  const { workOrders } = technician;

  await expect(workOrders.card('WO-101')).toContainText('WT-07, Blade inspection, Assigned');
  await expect(workOrders.card('WO-103')).toContainText('In progress');
});

test('searches by turbine, site and job @regression', async ({ technician }) => {
  const { workOrders } = technician;

  await workOrders.searchFor('yaw');
  await expect(workOrders.card('WO-105')).toBeVisible();
  await expect(workOrders.card('WO-101')).toBeHidden();

  await workOrders.searchFor('Østerild');
  await expect(workOrders.card('WO-103')).toBeVisible();
  await expect(workOrders.card('WO-105')).toBeHidden();

  await workOrders.searchFor('no such turbine');
  await expect(workOrders.empty).toBeVisible();
});

test('filters by status @regression', async ({ technician }) => {
  const { workOrders } = technician;
  await expect(workOrders.filter('all')).toBeSelected();

  await workOrders.filter('submitted').tap();

  await expect(workOrders.filter('submitted')).toBeSelected();
  await expect(workOrders.filter('all')).not.toBeSelected();
  await expect(workOrders.card('WO-104')).toBeVisible();
  await expect(workOrders.card('WO-101')).toBeHidden();
});

test('pull to refresh picks up a change made on the server @regression', async ({ technician, api }) => {
  const { workOrders } = technician;
  await expect(workOrders.card('WO-101')).toBeVisible();
  await api.updateWorkOrder('WO-101', { title: 'Blade repair' });

  await workOrders.refresh();

  await expect(workOrders.card('WO-101')).toContainText('Blade repair');
});

test('says so when there is nothing to do @regression', async ({ session, ui, api }) => {
  await api.setScenario('GET /work-orders', { type: 'empty' });

  await session.as('technician');

  await expect(ui.workOrders.empty).toHaveText('No work orders to show.');
});

test('a failed load can be retried @regression', async ({ session, ui, api }) => {
  await api.setScenario('GET /work-orders', {
    type: 'error',
    status: 500,
    message: 'Server is busy',
    times: 1,
  });
  await session.as('technician');
  await expect(ui.workOrders.error).toHaveText('Server is busy');

  await ui.workOrders.retry.tap();

  await expect(ui.workOrders.card('WO-101')).toBeVisible();
  await expect(ui.workOrders.error).toBeHidden();
});

test('a link opens one work order, and back returns to the list @regression', async ({ technician }) => {
  await technician.workOrder.open('WO-105');
  await expect(technician.workOrder.title).toHaveText('WT-21 · Yaw system check');
  await expect(technician.workOrder.status).toHaveText('Approved');

  await technician.workOrder.back.tap();

  await expect(technician.workOrders.title).toBeVisible();
});
