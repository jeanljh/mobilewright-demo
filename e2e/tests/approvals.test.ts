import { expect, test } from '../fixtures/test';
import { aDraft, readyToInspect, STEP } from '../support/builders';

test('approves a submitted inspection @smoke', async ({ supervisor, api }) => {
  const { approvals } = supervisor;
  await approvals.review('WO-104');
  await expect(approvals.technician).toHaveText('Submitted by Alex Tan');
  await expect(approvals.check('lightning')).toContainText('Fail (High)');

  const dialog = await approvals.askToApprove();
  expect(dialog.message()).toContain('The work order will be closed.');
  await dialog.accept();

  await expect(approvals.empty).toBeVisible();
  expect((await api.workOrder('WO-104')).status).toBe('approved');
});

test('cancelling the confirmation approves nothing @regression', async ({ supervisor, api }) => {
  const { approvals } = supervisor;
  await approvals.review('WO-104');

  const dialog = await approvals.askToApprove();
  await dialog.dismiss();

  await expect(approvals.reviewTitle).toBeVisible();
  expect(await api.requests('POST /inspections/:id/approve')).toHaveLength(0);
});

test('rejecting needs a reason, and reopens the job for the technician @regression', async ({
  supervisor,
  session,
  api,
}) => {
  const { approvals, workOrder, workOrders } = supervisor;
  await approvals.review('WO-104');
  await expect(approvals.rejectButton).toBeDisabled();

  await approvals.reject('Blade photo is missing');
  await expect(approvals.empty).toBeVisible();

  await session.as('technician');
  await expect(workOrders.card('WO-104')).toContainText('Rejected');
  await workOrder.open('WO-104');
  await expect(workOrder.rejection).toHaveText('Rejected: Blade photo is missing');
  await expect(workOrder.inspectionButton).toBeEnabled();
  expect((await api.workOrder('WO-104')).status).toBe('rejected');
});

test('a technician cannot open approvals @regression', async ({ device, technician }) => {
  await device.openUrl('windcheck://approvals');

  await expect(technician.approvals.forbidden).toHaveText('Only supervisors can approve inspections.');
});

test('submit, reject, redo and approve, across both roles @regression', async ({ session, ui, api }) => {
  test.slow(); // four sign-ins and two inspections
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.signOff })));

  await test.step('the technician submits', async () => {
    await session.as('technician');
    await ui.inspection.open(order.id);
    await ui.inspection.signAndSubmit();
    await expect(ui.syncQueue.status(order.id)).toHaveText('Synced');
  });

  await test.step('the supervisor rejects', async () => {
    await session.as('supervisor');
    await ui.approvals.review(order.id);
    await ui.approvals.reject('Check the brake pads again');
    await expect(ui.approvals.card(order.id)).toBeHidden();
  });

  await test.step('the technician redoes the inspection', async () => {
    await session.as('technician');
    await ui.inspection.open(order.id);
    await ui.inspection.completeAndSubmit();
    await expect(ui.syncQueue.status(order.id)).toHaveText('Synced');
  });

  await test.step('the supervisor approves', async () => {
    await session.as('supervisor');
    await ui.approvals.review(order.id);
    const dialog = await ui.approvals.askToApprove();
    await dialog.accept();
    await expect(ui.approvals.card(order.id)).toBeHidden();
  });

  expect((await api.workOrder(order.id)).status).toBe('approved');
  expect(await api.inspectionsFor(order.id)).toHaveLength(2);
});
