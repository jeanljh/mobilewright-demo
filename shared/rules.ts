// Business rules, kept free of React so they can be unit tested.
import type { InspectionDraft, Stroke } from './apiTypes';

export const CHECK_IN_RADIUS_M = 200;
export const WIND_LIMIT_MS = 12;

export const CHECKLIST = [
  { id: 'tower-bolts', label: 'Tower flange bolts torqued' },
  { id: 'nacelle-leaks', label: 'Nacelle free of oil leaks' },
  { id: 'yaw-brake', label: 'Yaw brake holds position' },
  { id: 'lightning', label: 'Lightning conductor intact' },
] as const;

export interface Measurement {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
}

export const MEASUREMENTS: Measurement[] = [
  { id: 'pitch', label: 'Blade pitch angle', unit: '°', min: -5, max: 90 },
  { id: 'gearbox-temp', label: 'Gearbox oil temperature', unit: '°C', min: 10, max: 80 },
  { id: 'brake-pad', label: 'Brake pad thickness', unit: 'mm', min: 5, max: 40 },
];

export const STEPS = ['Conditions', 'Checklist', 'Measurements', 'Blade map', 'Sign off'] as const;

export const emptyDraft = (): InspectionDraft => ({
  step: 0,
  windSpeed: '',
  rotorLocked: false,
  checklist: {},
  measurements: {},
  measurementNote: '',
  pins: [],
  signature: [],
});

/** Accepts "7", "7.5" and "7,5". Anything else is undefined. */
export function parseReading(text: string): number | undefined {
  const normalised = text.trim().replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(normalised) ? Number(normalised) : undefined;
}

export function isTooWindy(windSpeed: string): boolean {
  const value = parseReading(windSpeed);
  return value !== undefined && value > WIND_LIMIT_MS;
}

export function limitProblem(measurement: Measurement, text: string): string | undefined {
  const value = parseReading(text);
  if (value === undefined) {
    return undefined;
  }
  if (value > measurement.max) {
    return `Above the ${measurement.max} ${measurement.unit} limit`;
  }
  if (value < measurement.min) {
    return `Below the ${measurement.min} ${measurement.unit} limit`;
  }
  return undefined;
}

export const isOutOfLimits = (draft: InspectionDraft): boolean =>
  MEASUREMENTS.some(m => limitProblem(m, draft.measurements[m.id] ?? ''));

const MIN_INK = 100;

const inkLength = (strokes: Stroke[]) =>
  strokes.reduce(
    (total, stroke) =>
      total +
      stroke.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - stroke[i][0], y - stroke[i][1]), 0),
    0,
  );

// Judged by ink length, not point count: a busy phone merges touch events, so a quick
// signature can arrive as just a few points.
export const isSigned = (draft: InspectionDraft): boolean => inkLength(draft.signature) >= MIN_INK;

export function isStepComplete(draft: InspectionDraft, step: number): boolean {
  switch (step) {
    case 0:
      return parseReading(draft.windSpeed) !== undefined && !isTooWindy(draft.windSpeed) && draft.rotorLocked;
    case 1:
      return CHECKLIST.every(({ id }) => {
        const answer = draft.checklist[id];
        if (!answer) {
          return false;
        }
        return answer.result === 'pass' || Boolean(answer.severity && answer.notes?.trim());
      });
    case 2:
      return (
        MEASUREMENTS.every(m => parseReading(draft.measurements[m.id] ?? '') !== undefined) &&
        (!isOutOfLimits(draft) || draft.measurementNote.trim().length > 0)
      );
    case 3:
      return true; // no pins is fine
    case 4:
      return isSigned(draft);
    default:
      return false;
  }
}

/** Haversine distance. */
export function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

export const formatDistance = (meters: number): string =>
  meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
