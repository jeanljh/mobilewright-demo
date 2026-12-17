// Inspections are queued here first and sent from here, so none is lost without signal.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InspectionSubmission } from '../../shared/apiTypes';
import { api, messageFor, NetworkError, RequestError, retryOnNetworkError } from '../api/client';
import { useOrders } from './orders';
import { storage } from './storage';

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed' | 'conflict';

interface QueueItem {
  submission: InspectionSubmission;
  title: string;
  status: SyncStatus;
  message?: string;
}

export const newClientId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const failure = (error: unknown): Partial<QueueItem> => {
  if (error instanceof NetworkError) {
    return { status: 'pending', message: 'No connection. Tap Sync now to try again.' };
  }
  if (error instanceof RequestError && error.body.code === 'VERSION_CONFLICT') {
    return { status: 'conflict', message: error.message };
  }
  return { status: 'failed', message: messageFor(error) };
};

interface QueueState {
  items: QueueItem[];
  add: (submission: InspectionSubmission, title: string) => void;
  syncAll: () => Promise<void>;
  keepMine: (clientId: string) => Promise<void>;
  /** "Use server version": drops the inspection and reloads the work order. */
  discardMine: (clientId: string) => Promise<void>;
  reset: () => void;
}

const sending = new Set<string>();

export const useQueue = create<QueueState>()(
  persist(
    (set, get) => {
      const patch = (clientId: string, changes: Partial<QueueItem>) =>
        set(state => ({
          items: state.items.map(i => (i.submission.clientId === clientId ? { ...i, ...changes } : i)),
        }));

      const send = async (clientId: string) => {
        const item = get().items.find(i => i.submission.clientId === clientId);
        if (!item || sending.has(clientId)) {
          return;
        }
        sending.add(clientId);
        patch(clientId, { status: 'syncing', message: undefined });
        try {
          // Same clientId on every attempt: if only the reply was lost, the server spots the retry.
          await retryOnNetworkError(() => api.submitInspection(item.submission));
          patch(clientId, { status: 'synced' });
          useOrders.getState().refreshOne(item.submission.workOrderId);
        } catch (error) {
          patch(clientId, failure(error));
        } finally {
          sending.delete(clientId);
        }
      };

      return {
        items: [],
        add: (submission, title) =>
          set(state => ({
            items: [
              { submission, title, status: 'pending' },
              ...state.items.filter(i => i.submission.workOrderId !== submission.workOrderId),
            ],
          })),
        syncAll: async () => {
          for (const item of get().items) {
            // Still `syncing` means the app was closed mid-send.
            if (['pending', 'failed', 'syncing'].includes(item.status)) {
              await send(item.submission.clientId);
            }
          }
        },
        keepMine: async clientId => {
          set(state => ({
            items: state.items.map(i =>
              i.submission.clientId === clientId
                ? { ...i, submission: { ...i.submission, overwrite: true }, status: 'pending' }
                : i,
            ),
          }));
          await send(clientId);
        },
        discardMine: async clientId => {
          const item = get().items.find(i => i.submission.clientId === clientId);
          if (!item) {
            return;
          }
          set(state => ({ items: state.items.filter(i => i !== item) }));
          await useOrders.getState().refreshOne(item.submission.workOrderId);
        },
        reset: () => set({ items: [] }),
      };
    },
    { name: 'queue', storage },
  ),
);
