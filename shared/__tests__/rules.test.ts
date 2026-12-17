import {
  distanceMeters,
  emptyDraft,
  formatDistance,
  isSigned,
  isStepComplete,
  isTooWindy,
  limitProblem,
  MEASUREMENTS,
  parseReading,
} from '../rules';
import type { InspectionDraft } from '../apiTypes';

const [, gearboxTemp, brakePad] = MEASUREMENTS;

describe('readings', () => {
  it('reads dots and commas, and rejects anything else', () => {
    expect(parseReading(' 7,5 ')).toBe(7.5);
    expect(parseReading('-3')).toBe(-3);
    expect(parseReading('')).toBeUndefined();
    expect(parseReading('7m/s')).toBeUndefined();
  });

  it('locks out above 12 m/s, not at it', () => {
    expect(isTooWindy('12')).toBe(false);
    expect(isTooWindy('12.1')).toBe(true);
  });

  it('names the limit that was crossed', () => {
    expect(limitProblem(gearboxTemp, '81')).toBe('Above the 80 °C limit');
    expect(limitProblem(brakePad, '4.9')).toBe('Below the 5 mm limit');
    expect(limitProblem(brakePad, '5')).toBeUndefined();
  });
});

describe('wizard steps', () => {
  it('needs severity and notes on a failed check', () => {
    const passes = { result: 'pass' as const };
    const draft = {
      ...emptyDraft(),
      checklist: { 'tower-bolts': passes, 'nacelle-leaks': passes, 'yaw-brake': passes, lightning: passes },
    };
    expect(isStepComplete(draft, 1)).toBe(true);
    draft.checklist.lightning = { result: 'fail' } as never;
    expect(isStepComplete(draft, 1)).toBe(false);
    draft.checklist.lightning = { result: 'fail', severity: 'low', notes: 'Worn' } as never;
    expect(isStepComplete(draft, 1)).toBe(true);
  });

  it('needs a note to continue with a reading outside its limits', () => {
    const draft = { ...emptyDraft(), measurements: { pitch: '2', 'gearbox-temp': '95', 'brake-pad': '12' } };
    expect(isStepComplete(draft, 2)).toBe(false);
    expect(isStepComplete({ ...draft, measurementNote: 'Sensor under review' }, 2)).toBe(true);
  });
});

describe('distance', () => {
  const turbine = { latitude: 55.6867, longitude: -4.2733 };

  it('measures a short north offset to within a metre', () => {
    expect(distanceMeters(turbine, { ...turbine, latitude: turbine.latitude + 150 / 111_195 })).toBeCloseTo(
      150,
      0,
    );
  });

  it('formats metres and kilometres', () => {
    expect(formatDistance(149.6)).toBe('150 m');
    expect(formatDistance(1234)).toBe('1.2 km');
  });
});

describe('signature', () => {
  const signed = (...signature: InspectionDraft['signature']) => isSigned({ ...emptyDraft(), signature });

  it('counts ink, so a flick that arrived as two points is enough', () => {
    expect(
      signed([
        [0, 0],
        [150, 20],
      ]),
    ).toBe(true);
  });

  it('does not count taps or a small squiggle', () => {
    expect(
      signed(
        [[10, 10]],
        [[60, 10]],
        [
          [10, 40],
          [10, 40],
        ],
      ),
    ).toBe(false);
    expect(
      signed([
        [0, 0],
        [8, 0],
        [8, 8],
        [0, 8],
        [0, 0],
        [8, 8],
        [0, 8],
        [8, 0],
        [0, 0],
      ]),
    ).toBe(false);
  });
});
