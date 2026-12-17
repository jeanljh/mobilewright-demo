import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { TestIDs } from '../../shared/testIDs';
import type { ScreenProps } from '../navigation/types';
import { useQueue } from '../store/queue';
import { Button, Page } from '../ui/components';
import { styles } from '../ui/styles';
import { syncStatusLabel } from '../ui/labels';

export function SyncQueueScreen({ navigation }: ScreenProps<'SyncQueue'>) {
  const { items, syncAll, keepMine, discardMine } = useQueue();

  return (
    <Page
      title="Sync queue"
      titleTestID={TestIDs.sync.title}
      onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('WorkOrders'))}
      backTestID={TestIDs.sync.back}
      footer={<Button label="Sync now" testID={TestIDs.sync.syncNow} onPress={syncAll} />}>
      <ScrollView>
        {items.length === 0 ? (
          <Text style={styles.text} testID={TestIDs.sync.empty}>
            Nothing waiting to be sent.
          </Text>
        ) : null}
        {items.map(({ submission, title, status, message }) => (
          <View key={submission.clientId} style={styles.card}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.text} testID={TestIDs.sync.status(submission.workOrderId)}>
              {syncStatusLabel[status]}
            </Text>
            {message ? (
              <Text style={[styles.text, styles.muted]} testID={TestIDs.sync.message(submission.workOrderId)}>
                {message}
              </Text>
            ) : null}
            {status === 'conflict' ? (
              <View style={styles.row}>
                <Button
                  label="Keep mine"
                  testID={TestIDs.sync.keepMine(submission.workOrderId)}
                  onPress={() => keepMine(submission.clientId)}
                />
                <Button
                  kind="secondary"
                  label="Use server version"
                  testID={TestIDs.sync.useServer(submission.workOrderId)}
                  onPress={() => discardMine(submission.clientId)}
                />
              </View>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </Page>
  );
}
