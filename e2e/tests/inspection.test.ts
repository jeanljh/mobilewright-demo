import { expect, test } from '../fixtures/test';
import { pointIn } from '../support/actions';
import { aDraft, readyToInspect, STEP } from '../support/builders';

test('records a whole inspection @smoke', async ({ technician, api }) => {
  test.slow(); // every step of the wizard, typed by hand
  const { inspection, syncQueue } = technician;
  const order = await api.seedWorkOrder(readyToInspect());
  await inspection.open(order.id);

  await test.step('conditions', async () => {
    await inspection.fillConditions('7.5');
    await inspection.next.tap();
  });

  await test.step('checklist, with one defect', async () => {
    await inspection.passAll(['tower-bolts', 'nacelle-leaks', 'yaw-brake']);
    await inspection.failCheck('lightning', 'high', 'Scorch mark at the tip');
    await inspection.next.tap();
  });

  await test.step('measurements', async () => {
    await inspection.fillMeasurements();
    await inspection.next.tap();
  });

  await test.step('mark the defect on the blade', async () => {
    await inspection.expectStep(4);
    await inspection.blade.tap();
    await expect(inspection.pinCount).toHaveText('Defects marked: 1');
    await inspection.next.tap();
  });

  await test.step('sign and submit', async () => {
    await inspection.signAndSubmit();
    await expect(syncQueue.status(order.id)).toHaveText('Synced');
  });

  const [stored] = await api.inspectionsFor(order.id);
  expect(stored.data.windSpeed).toBe('7.5');
  const { lightning } = stored.data.checklist;
  expect(lightning.result).toBe('fail');
  expect(lightning.severity).toBe('high');
  expect(lightning.notes).toBe('Scorch mark at the tip');
  expect(stored.data.pins).toHaveLength(1);
  expect(stored.data.signature.length).toBeGreaterThan(0);
});

test('wind above 12 m/s stops the inspection @regression', async ({ technician, api }) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(readyToInspect());
  await inspection.open(order.id);

  await inspection.fillConditions('12.5');
  await expect(inspection.windLockout).toContainText('limit is 12 m/s');
  await expect(inspection.next).toBeDisabled();

  await inspection.type(inspection.windSpeed, '12');
  await expect(inspection.windLockout).toBeHidden();
  await expect(inspection.next).toBeEnabled();
});

test('a failed check needs a severity and notes @regression', async ({ technician, api }) => {
  const { inspection } = technician;
  const checklist = { ...aDraft().checklist };
  delete checklist.lightning;
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.checklist, checklist })));
  await inspection.open(order.id);
  await expect(inspection.next).toBeDisabled();

  await inspection.fail('lightning').tap();
  await expect(inspection.fail('lightning')).toBeSelected();
  await expect(inspection.next).toBeDisabled();

  await inspection.failCheck('lightning', 'medium', 'Loose clamp');

  await expect(inspection.next).toBeEnabled();
});

test('readings outside their limits are flagged and need explaining @regression', async ({
  technician,
  api,
}) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(
    readyToInspect(aDraft({ step: STEP.measurements, measurements: {} })),
  );
  await inspection.open(order.id);

  await inspection.fillMeasurements({ pitch: '95', 'gearbox-temp': '81', 'brake-pad': '4' });

  // Soft, so every wrong message is reported.
  await expect.soft(inspection.measurementError('pitch')).toHaveText('Above the 90 ° limit');
  await expect.soft(inspection.measurementError('gearbox-temp')).toHaveText('Above the 80 °C limit');
  await expect.soft(inspection.measurementError('brake-pad')).toHaveText('Below the 5 mm limit');
  await expect(inspection.next).toBeDisabled();

  await inspection.type(inspection.measurementNote, 'Sensor under review');
  await expect(inspection.next).toBeEnabled();
});

test('a draft survives the app being killed @regression', async ({ technician, session, api }) => {
  const { inspection, workOrder, workOrders } = technician;
  const order = await api.seedWorkOrder(readyToInspect());
  await inspection.open(order.id);
  await inspection.fillConditions('8');
  await inspection.next.tap();
  await inspection.passAll(['tower-bolts']);

  await session.restart();
  await expect(workOrders.title).toBeVisible();
  await workOrder.open(order.id);
  await expect(workOrder.inspectionButton).toContainText('Resume inspection');
  await workOrder.inspectionButton.tap();

  await inspection.expectStep(2);
  await expect(inspection.pass('tower-bolts')).toBeSelected();
});

test('rotating the device keeps what was entered @regression', async ({ device, technician, api }) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(readyToInspect());
  await inspection.open(order.id);
  await inspection.fillConditions('9');

  try {
    await device.setOrientation('landscape');
    await expect.poll(() => device.getOrientation()).toBe('landscape');
    await expect(inspection.windSpeed).toHaveValue('9');
    await expect(inspection.rotorLocked).toBeChecked();
  } finally {
    await device.setOrientation('portrait');
  }
  await expect(inspection.next).toBeEnabled();
});

test('defects are marked by tapping and removed by long press @regression', async ({
  screen,
  technician,
  api,
}) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.bladeMap })));
  await inspection.open(order.id);

  const nearTip = await pointIn(inspection.blade, 0.8, 0.5);
  await screen.tap(nearTip.x, nearTip.y);
  await expect(inspection.pinCount).toHaveText('Defects marked: 1');
  await expect(inspection.pin(1)).toContainText('80% from the root');

  const midSpan = await pointIn(inspection.blade, 0.4, 0.5);
  await screen.tap(midSpan.x, midSpan.y);
  await expect(inspection.pinCount).toHaveText('Defects marked: 2');

  // React Native needs 500 ms for a long press, more than the driver's default.
  await inspection.pin(1).longPress({ duration: 1000 });

  await expect(inspection.pinCount).toHaveText('Defects marked: 1');
  await expect(inspection.pin(1)).toContainText('40% from the root');
});

test('a defect marked while zoomed lands where it was tapped @regression', async ({
  screen,
  technician,
  api,
}) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.bladeMap })));
  await inspection.open(order.id);
  const centre = await pointIn(inspection.blade, 0.5, 0.5);

  await screen.doubleTap(centre.x, centre.y);
  await expect(inspection.zoom).toHaveText('Zoom 2.5x');

  // At 2.5x, 75% across the view is 60% along the blade.
  const right = await pointIn(inspection.blade, 0.75, 0.5);
  await screen.tap(right.x, right.y);
  await expect(inspection.pin(1)).toContainText('60% from the root');
});

test('nothing can be submitted without a signature @regression', async ({ technician, api }) => {
  const { inspection } = technician;
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.signOff })));
  await inspection.open(order.id);
  await expect(inspection.signatureStatus).toHaveText('Not signed');
  await expect(inspection.submit).toBeDisabled();

  await inspection.sign();
  await expect(inspection.submit).toBeEnabled();

  await inspection.clearSignature.tap();
  await expect(inspection.signatureStatus).toHaveText('Not signed');
  await expect(inspection.submit).toBeDisabled();
});

test('a sent inspection leaves no draft behind @regression', async ({ technician, api }) => {
  const { inspection, syncQueue, workOrder } = technician;
  const order = await api.seedWorkOrder(readyToInspect(aDraft({ step: STEP.signOff })));
  await inspection.open(order.id);
  await inspection.signAndSubmit();
  await expect(syncQueue.status(order.id)).toHaveText('Synced');

  // Rejected: the technician should get a fresh form, not the old draft.
  await api.updateWorkOrder(order.id, { status: 'rejected', rejectionReason: 'Redo' });
  await workOrder.open(order.id);

  await expect(workOrder.rejection).toHaveText('Rejected: Redo');
  await expect(workOrder.inspectionButton).toContainText('Start inspection');
});
