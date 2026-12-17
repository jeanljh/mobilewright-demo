import { LinkingOptions, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { ApprovalsScreen } from '../screens/ApprovalsScreen';
import { BriefingScreen } from '../screens/BriefingScreen';
import { InspectionScreen } from '../screens/inspection/InspectionScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { SyncQueueScreen } from '../screens/SyncQueueScreen';
import { WorkOrderDetailScreen } from '../screens/WorkOrderDetailScreen';
import { WorkOrdersScreen } from '../screens/WorkOrdersScreen';
import { useSession } from '../store/session';
import { useResets } from '../testing/resetStore';
import type { Routes } from './types';

const Stack = createNativeStackNavigator<Routes>();

export function RootNavigator() {
  const role = useSession(state => state.user?.role);
  const resets = useResets(state => state.count);

  // Deep links: windcheck://work-orders/WO-101, windcheck://approvals, windcheck://sync
  const linking = useMemo<LinkingOptions<Routes>>(
    () => ({
      prefixes: ['windcheck://'],
      filter: url => !url.startsWith('windcheck://e2e/'),
      config: {
        initialRouteName: role === 'supervisor' ? 'Approvals' : 'WorkOrders',
        screens:
          role === 'supervisor'
            ? { Approvals: 'approvals' }
            : {
                WorkOrders: 'work-orders',
                WorkOrderDetail: 'work-orders/:id',
                SyncQueue: 'sync',
                Approvals: 'approvals',
              },
      },
    }),
    [role],
  );

  return (
    <NavigationContainer key={resets} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
        {role === undefined ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : role === 'supervisor' ? (
          <>
            <Stack.Screen name="Approvals" component={ApprovalsScreen} />
            <Stack.Screen name="Review" component={ReviewScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="WorkOrders" component={WorkOrdersScreen} />
            <Stack.Screen name="WorkOrderDetail" component={WorkOrderDetailScreen} />
            <Stack.Screen name="Briefing" component={BriefingScreen} />
            <Stack.Screen name="Inspection" component={InspectionScreen} />
            <Stack.Screen name="SyncQueue" component={SyncQueueScreen} />
            <Stack.Screen name="Approvals" component={ApprovalsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
