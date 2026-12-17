// Every spec imports `test` from here.
import { expect, test as base } from '@mobilewright/test';
import type { Device, Screen } from '@mobilewright/core';
import { ApprovalsScreen } from '../screens/ApprovalsScreen';
import { BriefingScreen } from '../screens/BriefingScreen';
import { InspectionScreen } from '../screens/InspectionScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SyncQueueScreen } from '../screens/SyncQueueScreen';
import { WorkOrderScreen } from '../screens/WorkOrderScreen';
import { WorkOrdersScreen } from '../screens/WorkOrdersScreen';
import { MockApi } from '../support/MockApi';
import { Session } from './session';

const screens = (screen: Screen, device: Device) => ({
  login: new LoginScreen(screen, device),
  workOrders: new WorkOrdersScreen(screen, device),
  workOrder: new WorkOrderScreen(screen, device),
  briefing: new BriefingScreen(screen, device),
  inspection: new InspectionScreen(screen, device),
  syncQueue: new SyncQueueScreen(screen, device),
  approvals: new ApprovalsScreen(screen, device),
});

export type AppScreens = ReturnType<typeof screens>;

interface Fixtures {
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
  api: async ({}, use, testInfo) => {
    const api = new MockApi(`${testInfo.testId}-${testInfo.retry}-${Date.now().toString(36)}`);
    await api.reset();
    await use(api);
  },

  session: async ({ device, screen, api, platform }, use) => {
    await use(new Session(device, screen, api, platform));
  },

  ui: async ({ device, screen }, use) => {
    await use(screens(screen, device));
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
