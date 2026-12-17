import type { Device, Screen } from '@mobilewright/core';

// Locators are class fields, which are set up after a constructor runs. Taking `screen` in
// this base class means subclasses can already use it.
export class ScreenObject {
  constructor(protected readonly screen: Screen, protected readonly device: Device) {}
}
