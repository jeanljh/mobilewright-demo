import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import type { WorkOrder, WorkOrderStatus } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import type { ScreenProps } from '../navigation/types';
import { useOrders } from '../store/orders';
import { useQueue } from '../store/queue';
import { useSession } from '../store/session';
import { Banner, Button, Field, Page } from '../ui/components';
import { confirmSignOut } from '../ui/confirmSignOut';
import { capitalise, orderStatusLabel } from '../ui/labels';
import { styles } from '../ui/styles';
import { space } from '../ui/theme';

type Filter = 'all' | WorkOrderStatus;

const filters: Filter[] = ['all', 'assigned', 'in_progress', 'submitted', 'approved', 'rejected'];

const matches = (order: WorkOrder, search: string) =>
  `${order.turbine.code} ${order.turbine.site} ${order.title}`
    .toLowerCase()
    .includes(search.trim().toLowerCase());

export function WorkOrdersScreen({ navigation }: ScreenProps<'WorkOrders'>) {
  const { orders, loading, error, load } = useOrders();
  const unsent = useQueue(state => state.items.filter(i => i.status !== 'synced').length);
  const name = useSession(state => state.user?.name);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const shown = orders.filter(o => (filter === 'all' || o.status === filter) && matches(o, search));

  return (
    <Page
      title="Work orders"
      titleTestID={TestIDs.workOrders.title}
      actions={
        <>
          <Button
            kind="link"
            label={unsent ? `Sync (${unsent})` : 'Sync'}
            testID={TestIDs.workOrders.syncQueue}
            onPress={() => navigation.navigate('SyncQueue')}
          />
          <Button kind="link" label="Sign out" testID={TestIDs.workOrders.signOut} onPress={confirmSignOut} />
        </>
      }>
      <Text style={[styles.text, styles.muted]}>Signed in as {name}</Text>
      <Field
        label="Search"
        testID={TestIDs.workOrders.search}
        placeholder="Turbine, site or job"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
      />
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: space.s }}>
          {filters.map(key => (
            <Button
              key={key}
              kind="secondary"
              label={key === 'all' ? 'All' : orderStatusLabel[key]}
              selected={filter === key}
              testID={TestIDs.workOrders.filter(key)}
              onPress={() => setFilter(key)}
            />
          ))}
        </ScrollView>
      </View>
      {error ? (
        <View style={{ marginTop: space.m }}>
          <Banner tone="danger" testID={TestIDs.workOrders.error}>
            {orders.length ? `Could not refresh. ${error}` : error}
          </Banner>
          <Button kind="secondary" label="Try again" testID={TestIDs.workOrders.retry} onPress={load} />
        </View>
      ) : null}
      <FlatList
        testID={TestIDs.workOrders.list}
        style={{ marginTop: space.m }}
        data={shown}
        keyExtractor={order => order.id}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={
          loading || error ? undefined : (
            <Text style={styles.text} testID={TestIDs.workOrders.empty}>
              No work orders to show.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            testID={TestIDs.workOrders.card(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item.turbine.code}, ${item.title}, ${orderStatusLabel[item.status]}, ${
              item.priority
            } priority`}
            onPress={() => navigation.navigate('WorkOrderDetail', { id: item.id })}>
            <Text style={styles.cardTitle}>
              {item.turbine.code} · {item.title}
            </Text>
            <Text style={[styles.text, styles.muted]}>{item.turbine.site}</Text>
            <Text style={styles.text}>
              {orderStatusLabel[item.status]} · {capitalise(item.priority)} priority
            </Text>
          </Pressable>
        )}
      />
    </Page>
  );
}
