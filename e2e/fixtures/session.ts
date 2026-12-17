import { expect } from '@mobilewright/test';
import type { Device, Screen } from '@mobilewright/core';
import { TestIDs } from '../../shared/testIDs';
import { APP_ID, USERS } from '../support/env';
import type { MockApi } from '../support/MockApi';

type Role = 'technician' | 'supervisor';

/** Puts the app into a known state through the test link. */
export class Session {
  constructor(
    private readonly device: Device,
    private readonly screen: Screen,
    private readonly api: MockApi,
    private readonly platform?: 'ios' | 'android',
  ) {}

  private acceptsLocation = false;

  private get badge() {
    return this.screen.getByTestId(TestIDs.e2e.tenant);
  }

  /** Wipes the app, points it at this test's data and signs in. */
  async as(role: Role, { allowLocation = true } = {}) {
    if (allowLocation) {
      this.acceptLocationPrompts();
    }
    const { token } = await this.api.createSession(USERS[role]);
    await this.open(`&token=${token}`);
    const home = role === 'technician' ? TestIDs.workOrders.title : TestIDs.approvals.title;
    await expect(this.screen.getByTestId(home)).toBeVisible();
  }

  /** Wipes the app and stays on the sign-in screen. */
  async signedOut() {
    await this.open('');
    await expect(this.screen.getByTestId(TestIDs.login.screen)).toBeVisible();
  }

  /** Kills the app and starts it again, keeping its data. `whileClosed` runs in between. */
  async restart(whileClosed?: () => Promise<unknown>) {
    await this.device.terminateApp(APP_ID);
    await whileClosed?.();
    await this.device.launchApp(APP_ID);
    await this.ready();
  }

  /** The app is up and listening for links. */
  async ready() {
    await expect(this.badge).toBeVisible({ timeout: 30_000 });
  }

  private async open(extra: string) {
    await this.ready();
    if (this.platform === 'ios') {
      // iOS may ask "Open in WindCheck?" the first time.
      this.screen.once('dialog', dialog => dialog.tap(/^open$/i));
    }
    const tenant = this.api.tenant;
    const link = `windcheck://e2e/session?tenant=${encodeURIComponent(tenant)}${extra}`;
    // Now and then the app ignores the link right after a restart. Sending it again is harmless.
    for (let attempt = 1; ; attempt++) {
      await this.device.openUrl(link);
      try {
        await expect(this.badge).toHaveText(tenant, { timeout: 25_000 });
        return;
      } catch (error) {
        if (attempt === 2) {
          throw error;
        }
      }
    }
  }

  private acceptLocationPrompts() {
    if (this.acceptsLocation) {
      return;
    }
    this.acceptsLocation = true;
    this.screen.on('dialog', async dialog => {
      if (dialog.type() === 'permission') {
        await dialog.tap(/while using/i);
      }
    });
  }
}
