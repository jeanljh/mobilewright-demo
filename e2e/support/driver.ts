import { MobilecliDriver } from '@mobilewright/driver-mobilecli';

/**
 * Android sometimes returns an empty screen dump mid-transition. The stock driver then throws
 * a TypeError that locators don't retry (https://github.com/mobile-next/mobilewright/issues/515).
 * Treating it as "nothing on screen yet" lets them keep polling. Remove once fixed upstream.
 */
export class PatientDriver extends MobilecliDriver {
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
}
