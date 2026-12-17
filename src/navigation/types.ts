import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Routes = {
  Login: undefined;
  WorkOrders: undefined;
  WorkOrderDetail: { id: string };
  Briefing: { id: string };
  Inspection: { id: string };
  SyncQueue: undefined;
  Approvals: undefined;
  Review: { id: string };
};

export type ScreenProps<Name extends keyof Routes> = NativeStackScreenProps<Routes, Name>;
