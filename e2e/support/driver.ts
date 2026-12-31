import { MobilecliDriver } from '@mobilewright/driver-mobilecli';

/** The stock driver, with fixes for two problems on slow devices. */
export class PatientDriver extends MobilecliDriver {
  // Android sometimes returns an empty screen dump mid-transition. The stock driver then throws
  // a TypeError that locators don't retry. Treating it as "nothing on screen yet" lets them keep
  // polling. Remove once fixed upstream: https://github.com/mobile-next/mobilewright/issues/515
  override async getViewHierarchy() {
    try {
      return await super.getViewHierarchy();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes("reading 'map'")) {
        return [];
      }
      throw error;
    }
  }

  // The stock driver sends two taps, one after the other, which on a slow machine land too far
  // apart to count as a double tap. mobilecli's own sends both in one request, 150 ms apart.
  override async doubleTap(x: number, y: number) {
    // eslint-disable-next-line dot-notation -- `call` is private
    await this['call']('device.io.doubletap', { x: Math.round(x), y: Math.round(y) });
  }
}
