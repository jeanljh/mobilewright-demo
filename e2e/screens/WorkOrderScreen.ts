import { expect } from '@mobilewright/test';
import { TestIDs } from '../../shared/testIDs';
import { ScreenObject } from './ScreenObject';

export class WorkOrderScreen extends ScreenObject {
  readonly title = this.screen.getByTestId(TestIDs.detail.title);
  readonly status = this.screen.getByTestId(TestIDs.detail.status);
  readonly distance = this.screen.getByTestId(TestIDs.detail.distance);
  readonly checkInButton = this.screen.getByTestId(TestIDs.detail.checkIn);
  readonly checkedIn = this.screen.getByTestId(TestIDs.detail.checkedIn);
  readonly locationDenied = this.screen.getByTestId(TestIDs.detail.locationDenied);
  readonly briefingButton = this.screen.getByTestId(TestIDs.detail.briefing);
  readonly inspectionButton = this.screen.getByTestId(TestIDs.detail.startInspection);
  readonly rejection = this.screen.getByTestId(TestIDs.detail.rejection);
  readonly back = this.screen.getByTestId(TestIDs.detail.back);

  link(id: string) {
    return `windcheck://work-orders/${id}`;
  }

  async open(id: string) {
    await this.device.openUrl(this.link(id));
    await expect(this.title).toBeVisible();
  }
}
