import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './navigation/RootNavigator';
import { useHydrated } from './store/hydration';
import { useQueue } from './store/queue';
import { useSession } from './store/session';
import { testHooks } from './testing/hooks';
import { colors } from './ui/theme';

export default function App() {
  const ready = useHydrated();
  const technician = useSession(state => state.user?.role === 'technician');

  // Send anything still queued once a technician is signed in.
  useEffect(() => {
    if (ready && technician) {
      useQueue.getState().syncAll();
    }
  }, [ready, technician]);

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        {ready ? <RootNavigator /> : null}
        <testHooks.Badge />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
