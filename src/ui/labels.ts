import type { WorkOrderStatus } from '../../shared/apiTypes';
import type { SyncStatus } from '../store/queue';

export const orderStatusLabel: Record<WorkOrderStatus, string> = {
  assigned: 'Assigned',
  in_progress: 'In progress',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const syncStatusLabel: Record<SyncStatus, string> = {
  pending: 'Waiting to send',
  syncing: 'Sending',
  synced: 'Synced',
  failed: 'Failed',
  conflict: 'Conflict',
};

export const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
