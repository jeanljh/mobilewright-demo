import type { Device, Locator, Screen } from '@mobilewright/core';
import { typeInto } from '../support/actions';

export type Platform = 'ios' | 'android';

// Locators are class fields, which are set up after a constructor runs. Taking `screen` in
// this base class means subclasses can already use it.
export class ScreenObject {
  constructor(
    protected readonly screen: Screen,
    protected readonly device: Device,
    protected readonly platform?: Platform,
  ) {}

  async type(field: Locator, text: string, options?: { mask?: boolean }) {
    await typeInto(this.screen, field, text, { ...options, ios: this.platform === 'ios' });
  }
}
