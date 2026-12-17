// Saved data loads asynchronously. Wait for it before showing or resetting anything.
import { useEffect, useState } from 'react';
import { useDrafts } from './drafts';
import { useOrders } from './orders';
import { useQueue } from './queue';
import { useSession } from './session';

const persisted = [useSession, useOrders, useDrafts, useQueue];
const allHydrated = () => persisted.every(store => store.persist.hasHydrated());

function onHydrated(callback: () => void): () => void {
  const check = () => {
    if (allHydrated()) {
      callback();
    }
  };
  const unsubscribe = persisted.map(store => store.persist.onFinishHydration(check));
  check();
  return () => unsubscribe.forEach(stop => stop());
}

export const whenHydrated = () =>
  new Promise<void>(resolve => {
    onHydrated(resolve);
  });

export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);
  useEffect(() => onHydrated(() => setHydrated(true)), []);
  return hydrated;
}
