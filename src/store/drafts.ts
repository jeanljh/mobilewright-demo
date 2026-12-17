import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InspectionDraft, WorkOrder } from '../../shared/apiTypes';
import { emptyDraft } from '../../shared/rules';
import { storage } from './storage';

interface SavedDraft {
  /** The work order version this draft was started against. */
  baseVersion: number;
  draft: InspectionDraft;
}

interface DraftsState {
  drafts: Record<string, SavedDraft>;
  start: (order: WorkOrder) => void;
  update: (orderId: string, patch: Partial<InspectionDraft>) => void;
  discard: (orderId: string) => void;
  reset: () => void;
}

export const useDrafts = create<DraftsState>()(
  persist(
    set => ({
      drafts: {},
      start: order =>
        set(state =>
          state.drafts[order.id]
            ? state
            : {
                drafts: {
                  ...state.drafts,
                  [order.id]: { baseVersion: order.version, draft: order.draft ?? emptyDraft() },
                },
              },
        ),
      update: (orderId, patch) =>
        set(state => {
          const saved = state.drafts[orderId];
          return saved
            ? { drafts: { ...state.drafts, [orderId]: { ...saved, draft: { ...saved.draft, ...patch } } } }
            : state;
        }),
      discard: orderId =>
        set(state => {
          const { [orderId]: _discarded, ...rest } = state.drafts;
          return { drafts: rest };
        }),
      reset: () => set({ drafts: {} }),
    }),
    { name: 'drafts', storage },
  ),
);
