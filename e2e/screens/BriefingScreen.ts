import { expect } from '@mobilewright/test';
import { TestIDs } from '../../shared/testIDs';
import { ScreenObject } from './ScreenObject';

export class BriefingScreen extends ScreenObject {
  readonly passed = this.screen.getByTestId(TestIDs.briefing.passed);
  readonly continueButton = this.screen.getByTestId(TestIDs.briefing.continue);
  readonly back = this.screen.getByTestId(TestIDs.briefing.back);

  /** The web page, with Playwright's own locators and assertions. */
  async page() {
    // Attach only once the page has drawn.
    await expect(this.screen.getByText('Check answers')).toBeVisible({ timeout: 15_000 });
    // Android reports two WebView nodes and the testID is on neither, so select by position.
    return this.screen.getByWebView().first().page();
  }
}
