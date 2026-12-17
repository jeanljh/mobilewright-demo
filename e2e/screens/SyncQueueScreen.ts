import { expect } from '@mobilewright/test';
import { TestIDs } from '../../shared/testIDs';
import { ScreenObject } from './ScreenObject';

export class SyncQueueScreen extends ScreenObject {
  readonly title = this.screen.getByTestId(TestIDs.sync.title);
  readonly empty = this.screen.getByTestId(TestIDs.sync.empty);
  readonly syncNow = this.screen.getByTestId(TestIDs.sync.syncNow);

  status = (workOrderId: string) => this.screen.getByTestId(TestIDs.sync.status(workOrderId));
  message = (workOrderId: string) => this.screen.getByTestId(TestIDs.sync.message(workOrderId));
  keepMine = (workOrderId: string) => this.screen.getByTestId(TestIDs.sync.keepMine(workOrderId));
  useServer = (workOrderId: string) => this.screen.getByTestId(TestIDs.sync.useServer(workOrderId));

  async open() {
    await this.device.openUrl('windcheck://sync');
    await expect(this.title).toBeVisible();
  }
}
