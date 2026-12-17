import React, { useState } from 'react';
import { View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { TestIDs } from '../../shared/testIDs';
import { api, messageFor } from '../api/client';
import type { ScreenProps } from '../navigation/types';
import { useOrders } from '../store/orders';
import { useSession } from '../store/session';
import { testHooks } from '../testing/hooks';
import { Banner, Button, Page } from '../ui/components';
import { styles } from '../ui/styles';

export function BriefingScreen({ navigation, route }: ScreenProps<'Briefing'>) {
  const { id } = route.params;
  const apiUrl = useSession(state => state.apiUrl);
  const passed = useOrders(state => Boolean(state.orders.find(o => o.id === id)?.briefingPassedAt));
  const [error, setError] = useState<string>();

  const onMessage = async (event: WebViewMessageEvent) => {
    if (JSON.parse(event.nativeEvent.data).type !== 'briefing-passed') {
      return;
    }
    try {
      useOrders.getState().save(await api.passBriefing(id));
    } catch (failure) {
      setError(messageFor(failure));
    }
  };

  return (
    <Page
      title="Safety briefing"
      onBack={navigation.goBack}
      backTestID={TestIDs.briefing.back}
      footer={
        passed ? (
          <Button
            label="Continue to inspection"
            testID={TestIDs.briefing.continue}
            onPress={() => navigation.replace('Inspection', { id })}
          />
        ) : undefined
      }>
      {passed ? (
        <Banner tone="success" testID={TestIDs.briefing.passed}>
          Briefing passed. You can start the inspection.
        </Banner>
      ) : null}
      {error ? (
        <Banner tone="danger" testID={TestIDs.briefing.error}>
          {error}
        </Banner>
      ) : null}
      <View style={styles.fill}>
        <WebView
          testID={TestIDs.briefing.webview}
          source={{ uri: `${apiUrl}/briefing` }}
          originWhitelist={['http://*', 'https://*']}
          onMessage={onMessage}
          onError={() => setError('Could not load the briefing.')}
          // Lets Mobilewright attach to the page. Off outside the test build.
          webviewDebuggingEnabled={testHooks.enabled}
        />
      </View>
    </Page>
  );
}
