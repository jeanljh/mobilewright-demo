import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text } from 'react-native';
import type { InspectionWithOrder } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { api, messageFor } from '../api/client';
import type { ScreenProps } from '../navigation/types';
import { useSession } from '../store/session';
import { Banner, Button, Page } from '../ui/components';
import { confirmSignOut } from '../ui/confirmSignOut';
import { styles } from '../ui/styles';

export function ApprovalsScreen({ navigation }: ScreenProps<'Approvals'>) {
  const supervisor = useSession(state => state.user?.role === 'supervisor');
  const [items, setItems] = useState<InspectionWithOrder[]>();
  const [error, setError] = useState<string>();

  const load = useCallback(async () => {
    setError(undefined);
    try {
      setItems(await api.pendingInspections());
    } catch (failure) {
      setError(messageFor(failure));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (supervisor) {
        load();
      }
    }, [supervisor, load]),
  );

  if (!supervisor) {
    return (
      <Page title="Approvals" onBack={navigation.goBack}>
        <Banner tone="warning" testID={TestIDs.approvals.forbidden}>
          Only supervisors can approve inspections.
        </Banner>
      </Page>
    );
  }

  return (
    <Page
      title="Approvals"
      titleTestID={TestIDs.approvals.title}
      actions={
        <Button kind="link" label="Sign out" testID={TestIDs.approvals.signOut} onPress={confirmSignOut} />
      }>
      {error ? <Banner tone="danger">{error}</Banner> : null}
      <FlatList
        data={items ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
        ListEmptyComponent={
          items ? (
            <Text style={styles.text} testID={TestIDs.approvals.empty}>
              Nothing waiting for approval.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            testID={TestIDs.approvals.card(item.workOrderId)}
            accessibilityRole="button"
            accessibilityLabel={`${item.workOrder.turbine.code}, ${item.workOrder.title}, by ${item.technician}`}
            onPress={() => navigation.navigate('Review', { id: item.id })}>
            <Text style={styles.cardTitle}>
              {item.workOrder.turbine.code} · {item.workOrder.title}
            </Text>
            <Text style={[styles.text, styles.muted]}>Submitted by {item.technician}</Text>
          </Pressable>
        )}
      />
    </Page>
  );
}
