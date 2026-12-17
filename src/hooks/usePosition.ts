import Geolocation from '@react-native-community/geolocation';
import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

export interface Position {
  latitude: number;
  longitude: number;
}

Geolocation.setRNConfiguration({ skipPermissionRequests: true, locationProvider: 'android' });

async function allowed(): Promise<boolean> {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return new Promise(resolve =>
    Geolocation.requestAuthorization(
      () => resolve(true),
      () => resolve(false),
    ),
  );
}

/** Follows the device while `active`. Asks for permission first. */
export function usePosition(active: boolean): { position?: Position; denied: boolean } {
  const [position, setPosition] = useState<Position>();
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!active) {
      return;
    }
    let watch: number | undefined;
    let stopped = false;
    allowed().then(granted => {
      if (stopped) {
        return;
      }
      setDenied(!granted);
      if (granted) {
        watch = Geolocation.watchPosition(
          ({ coords }) => setPosition({ latitude: coords.latitude, longitude: coords.longitude }),
          () => {},
          { enableHighAccuracy: true, distanceFilter: 0, interval: 1000, fastestInterval: 500 },
        );
      }
    });
    return () => {
      stopped = true;
      if (watch !== undefined) {
        Geolocation.clearWatch(watch);
      }
    };
  }, [active]);

  return { position, denied };
}
