import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { CHECK_IN_RADIUS_M, distanceMeters, formatDistance } from '../../shared/rules';
import { TestIDs } from '../../shared/testIDs';
import { api, messageFor } from '../api/client';
import { usePosition } from '../hooks/usePosition';
import type { ScreenProps } from '../navigation/types';
import { useDrafts } from '../store/drafts';
import { useOrders } from '../store/orders';
import { Banner, Button, Page } from '../ui/components';
import { styles } from '../ui/styles';
import { capitalise, orderStatusLabel } from '../ui/labels';

export function WorkOrderDetailScreen({ navigation, route }: ScreenProps<'WorkOrderDetail'>) {
  const { id } = route.params;
  const order = useOrders(state => state.orders.find(o => o.id === id));
  const refreshOne = useOrders(state => state.refreshOne);
  const hasDraft = useDrafts(state => Boolean(state.drafts[id]));
  const [error, setError] = useState<string>();

  useFocusEffect(
    useCallback(() => {
      refreshOne(id);
    }, [refreshOne, id]),
  );

  const open =
    order?.status === 'assigned' || order?.status === 'in_progress' || order?.status === 'rejected';
  const needsCheckIn = Boolean(open && !order?.checkedInAt);
  const { position, denied } = usePosition(useIsFocused() && needsCheckIn);

  if (!order) {
    return (
      <Page title="Work order" onBack={navigation.goBack} backTestID={TestIDs.detail.back}>
        <Text style={styles.text} testID={TestIDs.detail.error}>
          Work order {id} was not found.
        </Text>
      </Page>
    );
  }

  const distance = position && distanceMeters(position, order.turbine);
  const inRange = distance !== undefined && distance <= CHECK_IN_RADIUS_M;

  const checkIn = async () => {
    setError(undefined);
    try {
      useOrders.getState().save(await api.checkIn(order.id, position!));
    } catch (failure) {
      setError(messageFor(failure));
    }
  };

  return (
    <Page
      title={`${order.turbine.code} · ${order.title}`}
      titleTestID={TestIDs.detail.title}
      onBack={navigation.goBack}
      backTestID={TestIDs.detail.back}>
      <ScrollView>
        <View style={styles.card}>
          <Text style={styles.cardTitle} testID={TestIDs.detail.status}>
            {orderStatusLabel[order.status]}
          </Text>
          <Text style={styles.text}>Site: {order.turbine.site}</Text>
          <Text style={styles.text}>Priority: {capitalise(order.priority)}</Text>
        </View>
        {order.status === 'rejected' && order.rejectionReason ? (
          <Banner tone="danger" testID={TestIDs.detail.rejection}>
            {`Rejected: ${order.rejectionReason}`}
          </Banner>
        ) : null}
        {error ? <Banner tone="danger">{error}</Banner> : null}
        {open ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>1. Check in at the turbine</Text>
              {order.checkedInAt ? (
                <Text style={styles.text} testID={TestIDs.detail.checkedIn}>
                  Checked in
                </Text>
              ) : (
                <>
                  {denied ? (
                    <Banner tone="warning" testID={TestIDs.detail.locationDenied}>
                      Location permission is needed to check in.
                    </Banner>
                  ) : (
                    <Text style={styles.text} testID={TestIDs.detail.distance}>
                      {distance === undefined
                        ? 'Finding your location…'
                        : `${formatDistance(distance)} from the turbine`}
                    </Text>
                  )}
                  <Button
                    label="Check in"
                    testID={TestIDs.detail.checkIn}
                    onPress={checkIn}
                    disabled={!inRange}
                  />
                </>
              )}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>2. Pass the safety briefing</Text>
              <Text style={styles.text}>{order.briefingPassedAt ? 'Passed' : 'Not passed yet'}</Text>
              <Button
                kind="secondary"
                label="Safety briefing"
                testID={TestIDs.detail.briefing}
                disabled={!order.checkedInAt || Boolean(order.briefingPassedAt)}
                onPress={() => navigation.navigate('Briefing', { id })}
              />
            </View>
            <Button
              label={hasDraft || order.draft ? 'Resume inspection' : 'Start inspection'}
              testID={TestIDs.detail.startInspection}
              disabled={!order.checkedInAt || !order.briefingPassedAt}
              onPress={() => navigation.navigate('Inspection', { id })}
            />
          </>
        ) : null}
      </ScrollView>
    </Page>
  );
}
