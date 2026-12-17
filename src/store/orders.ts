import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WorkOrder } from '../../shared/apiTypes';
import { api, messageFor } from '../api/client';
import { useSession } from './session';
import { storage } from './storage';

interface OrdersState {
  /** Cached on the device, so work can go on without signal. */
  orders: WorkOrder[];
  loading: boolean;
  error?: string;
  load: () => Promise<void>;
  refreshOne: (id: string) => Promise<void>;
  save: (order: WorkOrder) => void;
  reset: () => void;
}

// Bumped on every load and reset, so a late reply can't overwrite newer data.
let generation = 0;

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      loading: false,
      load: async () => {
        const mine = ++generation;
        set({ loading: true, error: undefined });
        try {
          const orders = await api.workOrders();
          if (mine === generation) {
            set({ orders, loading: false });
          }
        } catch (error) {
          if (mine === generation) {
            set({ loading: false, error: messageFor(error) });
          }
        }
      },
      refreshOne: async id => {
        const token = useSession.getState().token;
        try {
          const order = await api.workOrder(id);
          if (token === useSession.getState().token) {
            get().save(order);
          }
        } catch {
          // Keep the cached copy.
        }
      },
      save: order =>
        set(state => ({
          orders: state.orders.some(o => o.id === order.id)
            ? state.orders.map(o => (o.id === order.id ? order : o))
            : [order, ...state.orders],
        })),
      reset: () => {
        generation++;
        set({ orders: [], loading: false, error: undefined });
      },
    }),
    { name: 'orders', storage, partialize: state => ({ orders: state.orders }) },
  ),
);
