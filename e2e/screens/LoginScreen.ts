import { TestIDs } from '../../shared/testIDs';
import { typeInto } from '../support/actions';
import { ScreenObject } from './ScreenObject';

export class LoginScreen extends ScreenObject {
  readonly email = this.screen.getByTestId(TestIDs.login.email);
  readonly password = this.screen.getByTestId(TestIDs.login.password);
  readonly submit = this.screen.getByRole('button', { name: 'Sign in' });
  readonly error = this.screen.getByTestId(TestIDs.login.error);
  readonly notice = this.screen.getByTestId(TestIDs.login.notice);
  readonly view = this.screen.getByTestId(TestIDs.login.screen);

  async signIn(email: string, password: string) {
    await typeInto(this.screen, this.email, email);
    // mask keeps the password out of the report.
    await typeInto(this.screen, this.password, password, { mask: true });
    await this.submit.tap();
  }
}
