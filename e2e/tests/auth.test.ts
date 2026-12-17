import { expect, test } from '../fixtures/test';
import { PASSWORD, USERS } from '../support/env';

test.describe('signing in', () => {
  test.beforeEach(async ({ session }) => {
    await session.signedOut();
  });

  test('a technician lands on their work orders @smoke', async ({ ui }) => {
    await ui.login.signIn(USERS.technician, PASSWORD);

    await expect(ui.workOrders.title).toBeVisible();
    await expect(ui.workOrders.card('WO-101')).toBeVisible();
  });

  test('a supervisor lands on approvals @smoke', async ({ ui }) => {
    await ui.login.signIn(USERS.supervisor, PASSWORD);

    await expect(ui.approvals.title).toBeVisible();
    await expect(ui.approvals.card('WO-104')).toBeVisible();
  });

  test('a wrong password is refused @regression', async ({ ui }) => {
    await ui.login.signIn(USERS.technician, 'not-the-password');

    await expect(ui.login.error).toHaveText('Incorrect email or password');
    await expect(ui.login.submit).toBeEnabled();
  });

  test('an empty form is not sent @regression', async ({ ui, api }) => {
    await ui.login.submit.tap();

    await expect(ui.login.error).toHaveText('Enter your email and password.');
    expect(await api.requests('POST /auth/login')).toHaveLength(0);
  });

  test('a locked account is told who to contact @regression', async ({ ui }) => {
    await ui.login.signIn(USERS.locked, PASSWORD);

    await expect(ui.login.error).toContainText('This account is locked');
  });
});

test.describe('ending a session', () => {
  test('an expired session returns to sign-in and says why @regression', async ({ technician, api }) => {
    await expect(technician.workOrders.card('WO-101')).toBeVisible();
    await api.expireSessions();

    await technician.workOrders.refresh();

    await expect(technician.login.notice).toHaveText('Your session has expired. Sign in again.');
  });

  test('sign out asks first, and cancelling stays signed in @regression', async ({ technician }) => {
    const dialog = await technician.workOrders.askToSignOut();
    expect(dialog.type()).toBe('confirm');
    await dialog.dismiss();

    await expect(technician.workOrders.title).toBeVisible();
    await expect(technician.login.view).toBeHidden();
  });

  test('confirming sign out returns to sign-in @regression', async ({ technician }) => {
    const dialog = await technician.workOrders.askToSignOut();
    await dialog.accept();

    await expect(technician.login.view).toBeVisible();
  });
});
