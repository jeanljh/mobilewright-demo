import { expect } from '@mobilewright/test';
import { TestIDs } from '../../shared/testIDs';
import { scrollTo, typeInto } from '../support/actions';
import { ScreenObject } from './ScreenObject';

const ids = TestIDs.review;

export class ApprovalsScreen extends ScreenObject {
  readonly title = this.screen.getByTestId(TestIDs.approvals.title);
  readonly empty = this.screen.getByTestId(TestIDs.approvals.empty);
  readonly forbidden = this.screen.getByTestId(TestIDs.approvals.forbidden);
  readonly reviewTitle = this.screen.getByTestId(ids.title);
  readonly technician = this.screen.getByTestId(ids.technician);
  readonly approveButton = this.screen.getByTestId(ids.approve);
  readonly reason = this.screen.getByTestId(ids.reason);
  readonly rejectButton = this.screen.getByTestId(ids.reject);

  card = (workOrderId: string) => this.screen.getByTestId(TestIDs.approvals.card(workOrderId));
  check = (id: string) => this.screen.getByTestId(ids.check(id));

  async review(workOrderId: string) {
    await this.card(workOrderId).tap();
    await expect(this.reviewTitle).toBeVisible();
  }

  /** Taps Approve and returns the confirmation dialog. */
  async askToApprove() {
    await scrollTo(this.screen, this.approveButton);
    const dialog = this.screen.waitForEvent('dialog');
    await this.approveButton.tap();
    return dialog;
  }

  async reject(reason: string) {
    await scrollTo(this.screen, this.reason);
    await typeInto(this.screen, this.reason, reason);
    await scrollTo(this.screen, this.rejectButton);
    await this.rejectButton.tap();
  }
}
