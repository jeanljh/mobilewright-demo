import { expect } from '@mobilewright/test';
import type { WorkOrderStatus } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { pullToRefresh, typeInto } from '../support/actions';
import { ScreenObject } from './ScreenObject';

export class WorkOrdersScreen extends ScreenObject {
  readonly title = this.screen.getByTestId(TestIDs.workOrders.title);
  readonly search = this.screen.getByTestId(TestIDs.workOrders.search);
  readonly list = this.screen.getByTestId(TestIDs.workOrders.list);
  readonly empty = this.screen.getByTestId(TestIDs.workOrders.empty);
  readonly error = this.screen.getByTestId(TestIDs.workOrders.error);
  readonly retry = this.screen.getByTestId(TestIDs.workOrders.retry);

  card(id: string) {
    return this.screen.getByTestId(TestIDs.workOrders.card(id));
  }

  filter(key: 'all' | WorkOrderStatus) {
    return this.screen.getByTestId(TestIDs.workOrders.filter(key));
  }

  async searchFor(text: string) {
    await typeInto(this.screen, this.search, text);
  }

  async refresh() {
    await pullToRefresh(this.screen, this.list);
  }

  /** Taps Sign out and returns the confirmation dialog. */
  async askToSignOut() {
    // Wait before tapping: a dialog event fires only once.
    const dialog = this.screen.waitForEvent('dialog');
    await this.screen.getByTestId(TestIDs.workOrders.signOut).tap();
    return dialog;
  }

  async open() {
    await this.device.openUrl('windcheck://work-orders');
    await expect(this.title).toBeVisible();
  }
}
