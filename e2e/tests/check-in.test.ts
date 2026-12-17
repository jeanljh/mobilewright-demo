import { expect, test } from '../fixtures/test';
import { northOf, TURBINE_WT07 } from '../support/geo';
import { APP_ID } from '../support/env';

// Don't leak the fake position into the next test.
test.afterEach(async ({ device }) => {
  await device.setGeolocation(null);
});

test('checks in next to the turbine @smoke', async ({ device, technician, api }) => {
  await device.setGeolocation(northOf(TURBINE_WT07, 20));
  await technician.workOrder.open('WO-101');

  await technician.workOrder.checkInButton.tap();

  await expect(technician.workOrder.checkedIn).toBeVisible();
  await expect(technician.workOrder.status).toHaveText('In progress');
  await expect(technician.workOrder.briefingButton).toBeEnabled();
  expect((await api.workOrder('WO-101')).checkedInAt).toBeTruthy();
});

test('walking into range enables check-in @regression', async ({ device, technician, api }) => {
  const { workOrder } = technician;
  await device.setGeolocation(northOf(TURBINE_WT07, 1500));
  await workOrder.open('WO-101');
  await expect(workOrder.distance).toContainText('1.5 km');
  await expect(workOrder.checkInButton).toBeDisabled();

  await device.setGeolocation(northOf(TURBINE_WT07, 150));

  await expect(workOrder.distance).toContainText(/1[45]\d m/);
  await expect(workOrder.checkInButton).toBeEnabled();
  expect(await api.requests('POST /work-orders/:id/check-in')).toHaveLength(0);
});

test('250 m away is still too far @regression', async ({ device, technician }) => {
  await device.setGeolocation(northOf(TURBINE_WT07, 250));
  await technician.workOrder.open('WO-101');

  await expect(technician.workOrder.distance).toContainText(/2[45]\d m/);
  await expect(technician.workOrder.checkInButton).toBeDisabled();
});

test('explains itself when location is refused @regression', async ({ app, device, screen, session, ui }) => {
  // Clearing the app's data also resets its permissions, so the prompt comes back.
  await app.clearData();
  await device.launchApp(APP_ID);
  await session.as('technician', { allowLocation: false });
  const prompt = screen.waitForEvent('dialog');
  await device.openUrl(ui.workOrder.link('WO-101'));

  const dialog = await prompt;
  expect(dialog.type()).toBe('permission');
  await dialog.tap(/don.t allow/i);

  await expect(ui.workOrder.locationDenied).toHaveText('Location permission is needed to check in.');
  await expect(ui.workOrder.checkInButton).toBeDisabled();
});
