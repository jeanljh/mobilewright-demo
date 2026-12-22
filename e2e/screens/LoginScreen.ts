import { expect } from '@mobilewright/test';
import { TestIDs } from '../../shared/testIDs';
import { ScreenObject } from './ScreenObject';

export class LoginScreen extends ScreenObject {
  readonly email = this.screen.getByTestId(TestIDs.login.email);
  readonly password = this.screen.getByTestId(TestIDs.login.password);
  readonly submit = this.screen.getByRole('button', { name: 'Sign in' });
  readonly error = this.screen.getByTestId(TestIDs.login.error);
  readonly notice = this.screen.getByTestId(TestIDs.login.notice);
  readonly view = this.screen.getByTestId(TestIDs.login.screen);

  async signIn(email: string, password: string) {
    await this.type(this.email, email);
    // mask keeps the password out of the report.
    await this.type(this.password, password, { mask: true });
    await this.submit.tap();
    if (this.platform === 'ios') {
      await this.declineSavePassword();
    }
  }

  /** A good sign-in makes iOS offer to save the password, and the prompt covers the app. */
  private async declineSavePassword() {
    const notNow = this.screen.getByText('Not Now');
    // A bad sign-in shows an error and no prompt, so stop waiting at either.
    await expect(notNow.or(this.error))
      .toBeVisible({ timeout: 15_000 })
      .catch(() => undefined);
    if (await notNow.isVisible()) {
      await notNow.tap();
    }
  }
}
