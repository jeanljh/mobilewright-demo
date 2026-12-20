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
      // After a good sign-in iOS asks to save the password, and the prompt covers the app.
      await this.screen
        .getByText('Not Now')
        .tap({ timeout: 5_000 })
        .catch(() => undefined);
    }
  }
}
