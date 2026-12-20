// Every spec imports `test` from here.
import { expect, test as base } from '@mobilewright/test';
import type { Device, Screen } from '@mobilewright/core';
import { ApprovalsScreen } from '../screens/ApprovalsScreen';
import { BriefingScreen } from '../screens/BriefingScreen';
import { InspectionScreen } from '../screens/InspectionScreen';
import { LoginScreen } from '../screens/LoginScreen';
import type { Platform } from '../screens/ScreenObject';
import { SyncQueueScreen } from '../screens/SyncQueueScreen';
import { WorkOrderScreen } from '../screens/WorkOrderScreen';
import { WorkOrdersScreen } from '../screens/WorkOrdersScreen';
import { describeScreen } from '../support/describeScreen';
import { MockApi } from '../support/MockApi';
import { Session } from './session';

const screens = (screen: Screen, device: Device, platform?: Platform) => ({
  login: new LoginScreen(screen, device, platform),
  workOrders: new WorkOrdersScreen(screen, device, platform),
  workOrder: new WorkOrderScreen(screen, device, platform),
  briefing: new BriefingScreen(screen, device, platform),
  inspection: new InspectionScreen(screen, device, platform),
  syncQueue: new SyncQueueScreen(screen, device, platform),
  approvals: new ApprovalsScreen(screen, device, platform),
});

export type AppScreens = ReturnType<typeof screens>;

interface Fixtures {
  openPrompt: void;
  screenOnFailure: void;
  /** The mock server, scoped to this test's own data. */
  api: MockApi;
  session: Session;
  /** Screen objects, nobody signed in. */
  ui: AppScreens;
  /** Screen objects, signed in as a technician. */
  technician: AppScreens;
  /** Screen objects, signed in as a supervisor. */
  supervisor: AppScreens;
}

export const test = base.extend<Fixtures>({
  // iOS may ask "Open in WindCheck?" when a test opens a link. Any other dialog is left to the test.
  openPrompt: [
    async ({ screen, platform }, use) => {
      if (platform === 'ios') {
        const open = /^open$/i;
        screen.on('dialog', async dialog => {
          if (dialog.buttons().some(name => open.test(name))) {
            await dialog.tap(open);
          }
        });
      }
      await use();
    },
    { auto: true },
  ],

  screenOnFailure: [
    async ({ device, screen }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus) {
        console.log(await describeScreen(device, screen));
      }
    },
    { auto: true },
  ],

  api: async ({}, use, testInfo) => {
    const api = new MockApi(`${testInfo.testId}-${testInfo.retry}-${Date.now().toString(36)}`);
    await api.reset();
    await use(api);
  },

  session: async ({ device, screen, api }, use) => {
    await use(new Session(device, screen, api));
  },

  ui: async ({ device, screen, platform }, use) => {
    await use(screens(screen, device, platform));
  },

  technician: async ({ session, ui }, use) => {
    await session.as('technician');
    await use(ui);
  },

  supervisor: async ({ session, ui }, use) => {
    await session.as('supervisor');
    await use(ui);
  },
});

export { expect };
