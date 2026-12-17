export type Role = 'technician' | 'supervisor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export type WorkOrderStatus = 'assigned' | 'in_progress' | 'submitted' | 'approved' | 'rejected';

export type Priority = 'low' | 'medium' | 'high';

export interface Turbine {
  code: string;
  site: string;
  latitude: number;
  longitude: number;
}

export interface WorkOrder {
  id: string;
  title: string;
  turbine: Turbine;
  priority: Priority;
  status: WorkOrderStatus;
  assigneeId: string;
  /** Goes up on every change. A submission built on an older version conflicts. */
  version: number;
  checkedInAt?: string;
  briefingPassedAt?: string;
  rejectionReason?: string;
  /** A draft started on another device, offered when this one has none. */
  draft?: InspectionDraft;
}

export type CheckResult = 'pass' | 'fail';

export type Severity = 'low' | 'medium' | 'high';

export interface ChecklistAnswer {
  result: CheckResult;
  severity?: Severity;
  notes?: string;
}

export interface DefectPin {
  id: string;
  /** 0 at the blade root, 1 at the tip. */
  x: number;
  /** 0 at the leading edge, 1 at the trailing edge. */
  y: number;
}

/** One pen stroke: [x, y] points in pad coordinates. */
export type Stroke = Array<[number, number]>;

export interface InspectionData {
  windSpeed: string;
  rotorLocked: boolean;
  checklist: Record<string, ChecklistAnswer>;
  measurements: Record<string, string>;
  measurementNote: string;
  pins: DefectPin[];
  signature: Stroke[];
}

export interface InspectionDraft extends InspectionData {
  step: number;
}

export interface InspectionSubmission {
  /** Made once per inspection and resent on every retry, so the server stores it once. */
  clientId: string;
  workOrderId: string;
  baseVersion: number;
  /** Set by "Keep mine" after a conflict. */
  overwrite?: boolean;
  data: InspectionData;
}

export type InspectionStatus = 'submitted' | 'approved' | 'rejected';

export interface Inspection {
  id: string;
  clientId: string;
  workOrderId: string;
  submittedBy: string;
  submittedAt: string;
  status: InspectionStatus;
  rejectionReason?: string;
  data: InspectionData;
}

export interface InspectionWithOrder extends Inspection {
  workOrder: WorkOrder;
  technician: string;
}

export interface ApiError {
  code: string;
  message: string;
  workOrder?: WorkOrder;
}
