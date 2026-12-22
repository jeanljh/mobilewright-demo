// The briefing is a web page, so these use Playwright's expect. The bodies are shared with e2e/web.
import { expect as webExpect } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import { failsWithAWrongAnswer, passesWithCorrectAnswers } from '../specs/briefingSpec';

// mobilecli reaches an iOS web view by attaching lldb and gives it 30 seconds. GitHub's macOS
// runners need 25 to 55.
test.skip(({ platform }) => platform === 'ios' && Boolean(process.env.CI), 'lldb is too slow on CI');

test.beforeEach(async ({ technician, api }) => {
  const order = await api.seedWorkOrder({ status: 'in_progress', checkedInAt: new Date().toISOString() });
  await technician.workOrder.open(order.id);
  await expect(technician.workOrder.inspectionButton).toBeDisabled();
  await technician.workOrder.briefingButton.tap();
});

test('passing the quiz unlocks the inspection @smoke', async ({ ui }) => {
  const page = await ui.briefing.page();

  await passesWithCorrectAnswers(page, webExpect);

  // The page tells the app, which then shows native controls.
  await expect(ui.briefing.passed).toBeVisible();
  await ui.briefing.continueButton.tap();
  await ui.inspection.expectStep(1);
});

test('a wrong answer keeps the inspection locked @regression', async ({ ui, api }) => {
  const page = await ui.briefing.page();

  await failsWithAWrongAnswer(page, webExpect);

  await expect(ui.briefing.passed).toBeHidden();
  expect(await api.requests('POST /work-orders/:id/briefing')).toHaveLength(0);
  await ui.briefing.back.tap();
  await expect(ui.workOrder.inspectionButton).toBeDisabled();
});
