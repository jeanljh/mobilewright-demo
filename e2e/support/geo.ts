export const TURBINE_WT07 = { latitude: 55.6867, longitude: -4.2733 };

const METERS_PER_DEGREE_LATITUDE = 111_195;

export const northOf = (point: { latitude: number; longitude: number }, meters: number) => ({
  latitude: point.latitude + meters / METERS_PER_DEGREE_LATITUDE,
  longitude: point.longitude,
});
