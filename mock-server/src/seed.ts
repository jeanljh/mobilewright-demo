import type { Inspection, InspectionData, User, WorkOrder } from '../../shared/apiTypes';

/** Demo accounts only; this password is not used anywhere else. */
export const DEFAULT_PASSWORD = 'Turbine#2026';

export type StoredUser = User & { password: string; locked?: boolean };

export const seedUsers = (): StoredUser[] => [
  {
    id: 'u-tech',
    name: 'Alex Tan',
    email: 'tech@windcheck.test',
    role: 'technician',
    password: DEFAULT_PASSWORD,
  },
  {
    id: 'u-sup',
    name: 'Sam Rivera',
    email: 'supervisor@windcheck.test',
    role: 'supervisor',
    password: DEFAULT_PASSWORD,
  },
  {
    id: 'u-locked',
    name: 'Jo Park',
    email: 'locked@windcheck.test',
    role: 'technician',
    password: DEFAULT_PASSWORD,
    locked: true,
  },
];

const whitelee = { site: 'Whitelee', latitude: 55.6867, longitude: -4.2733 };
const osterild = { site: 'Østerild', latitude: 57.0487, longitude: 8.8814 };

export const seedWorkOrders = (): WorkOrder[] => [
  {
    id: 'WO-101',
    title: 'Blade inspection',
    turbine: { code: 'WT-07', ...whitelee },
    priority: 'high',
    status: 'assigned',
    assigneeId: 'u-tech',
    version: 1,
  },
  {
    id: 'WO-102',
    title: 'Gearbox service check',
    turbine: { code: 'WT-12', ...whitelee },
    priority: 'medium',
    status: 'assigned',
    assigneeId: 'u-tech',
    version: 1,
  },
  {
    id: 'WO-103',
    title: 'Annual tower inspection',
    turbine: { code: 'WT-03', ...osterild },
    priority: 'low',
    status: 'in_progress',
    assigneeId: 'u-tech',
    version: 1,
    checkedInAt: '2026-12-01T08:00:00.000Z',
    briefingPassedAt: '2026-12-01T08:05:00.000Z',
  },
  {
    id: 'WO-104',
    title: 'Lightning strike follow-up',
    turbine: { code: 'WT-19', ...osterild },
    priority: 'high',
    status: 'submitted',
    assigneeId: 'u-tech',
    version: 2,
    checkedInAt: '2026-11-28T09:00:00.000Z',
    briefingPassedAt: '2026-11-28T09:05:00.000Z',
  },
  {
    id: 'WO-105',
    title: 'Yaw system check',
    turbine: { code: 'WT-21', ...whitelee },
    priority: 'low',
    status: 'approved',
    assigneeId: 'u-tech',
    version: 3,
  },
];

export const seedInspectionData = (): InspectionData => ({
  windSpeed: '6.5',
  rotorLocked: true,
  checklist: {
    'tower-bolts': { result: 'pass' },
    'nacelle-leaks': { result: 'pass' },
    'yaw-brake': { result: 'pass' },
    lightning: { result: 'fail', severity: 'high', notes: 'Scorch mark at blade tip receptor' },
  },
  measurements: { pitch: '2', 'gearbox-temp': '54', 'brake-pad': '12' },
  measurementNote: '',
  pins: [{ id: 'pin-1', x: 0.92, y: 0.4 }],
  signature: [
    [
      [10, 40],
      [30, 20],
      [50, 45],
      [70, 25],
      [90, 40],
      [110, 22],
      [130, 38],
      [150, 30],
    ],
  ],
});

export const seedInspections = (): Inspection[] => [
  {
    id: 'IN-1',
    clientId: 'seed-wo-104',
    workOrderId: 'WO-104',
    submittedBy: 'u-tech',
    submittedAt: '2026-11-28T10:12:00.000Z',
    status: 'submitted',
    data: seedInspectionData(),
  },
];
