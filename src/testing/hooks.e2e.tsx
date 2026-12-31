// Test-only. A link like windcheck://e2e/session?tenant=abc&token=xyz wipes the app, points
// it at that tenant and signs in, which is much faster than using the sign-in screen.
import React from 'react';
import { Linking, StyleSheet, Text } from 'react-native';
import { create } from 'zustand';
import { TestIDs } from '../../shared/testIDs';
import { api, retryOnNetworkError } from '../api/client';
import { useDrafts } from '../store/drafts';
import { whenHydrated } from '../store/hydration';
import { useOrders } from '../store/orders';
import { useQueue } from '../store/queue';
import { useSession } from '../store/session';
import { useResets } from './resetStore';

const PREFIX = 'windcheck://e2e/session?';

const useReady = create<{ tenant?: string; error?: string }>(() => ({}));

const query = (url: string): Record<string, string> =>
  Object.fromEntries(
    url
      .slice(PREFIX.length)
      .split('&')
      .map(pair => pair.split('=').map(decodeURIComponent)),
  );

async function handle(url: string) {
  const { tenant, token } = query(url);
  useReady.setState({ tenant: undefined, error: undefined });
  // Loading saved data after the reset would undo it.
  await whenHydrated();
  useSession.getState().signOut();
  useSession.setState({ tenant });
  useOrders.getState().reset();
  useDrafts.getState().reset();
  useQueue.getState().reset();
  if (token) {
    useSession.setState({ token });
    // The first request of a freshly started app is the slowest.
    const user = await retryOnNetworkError(() => api.me());
    useSession.getState().signIn(token, user);
  }
  useResets.setState(state => ({ count: state.count + 1 }));
  // Last, because tests wait for it.
  useReady.setState({ tenant });
}

const receive = (url?: string | null) => {
  if (url?.startsWith(PREFIX)) {
    handle(url).catch(error => {
      console.warn('Test link failed', error);
      // Shown on the badge, so a test that gives up waiting can say why.
      useReady.setState({ error: error instanceof Error ? error.message : String(error) });
    });
  }
};

// Subscribe as soon as the bundle loads, so no link can arrive before we're listening.
Linking.addEventListener('url', event => receive(event.url));
Linking.getInitialURL().then(receive);

function Badge() {
  const { tenant, error } = useReady();
  return (
    <Text style={styles.badge} testID={TestIDs.e2e.tenant}>
      {error ? `e2e error: ${error}` : tenant ?? 'e2e build'}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', right: 8, bottom: 0, fontSize: 9, color: '#8795a5' },
});

export const testHooks = {
  enabled: true,
  Badge,
  // Mobilewright sends a double tap as two requests, which can be over 500 ms apart on a slow machine.
  doubleTapMs: 3_000,
};
