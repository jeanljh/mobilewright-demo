// Valid by default, so a test only says what matters to it.
import type { InspectionDraft, WorkOrder } from '../../shared/apiTypes';
import { CHECKLIST } from '../../shared/rules';

const passingChecklist = (): InspectionDraft['checklist'] =>
  Object.fromEntries(CHECKLIST.map(item => [item.id, { result: 'pass' as const }]));

/** A valid inspection parked on a step, not yet signed. */
export const aDraft = (overrides: Partial<InspectionDraft> = {}): InspectionDraft => ({
  step: 0,
  windSpeed: '6.5',
  rotorLocked: true,
  checklist: passingChecklist(),
  measurements: { pitch: '2', 'gearbox-temp': '54', 'brake-pad': '12' },
  measurementNote: '',
  pins: [],
  signature: [],
  ...overrides,
});

export const STEP = { conditions: 0, checklist: 1, measurements: 2, bladeMap: 3, signOff: 4 } as const;

/** A work order that is checked in, briefed and ready to inspect. */
export const readyToInspect = (draft?: InspectionDraft): Partial<WorkOrder> => ({
  status: 'in_progress',
  checkedInAt: new Date().toISOString(),
  briefingPassedAt: new Date().toISOString(),
  draft,
});
