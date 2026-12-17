import type { Inspection, WorkOrder } from '../../shared/apiTypes';
import { ScenarioRegistry } from './scenarios';
import { seedInspections, seedUsers, seedWorkOrders, StoredUser } from './seed';

export interface JournalEntry {
  method: string;
  url: string;
  route: string;
  body?: unknown;
  status?: number;
  at: string;
}

// Each test gets its own tenant, so tests can change data without affecting each other.
export class TenantState {
  users: StoredUser[] = seedUsers();
  workOrders: WorkOrder[] = seedWorkOrders();
  inspections: Inspection[] = seedInspections();
  tokens = new Map<string, string>(); // token to user id
  journal: JournalEntry[] = [];
  scenarios = new ScenarioRegistry();
  private inspectionSeq = 1;
  private workOrderSeq = 200;

  findOrder(id: string) {
    return this.workOrders.find(o => o.id === id);
  }

  findInspection(id: string) {
    return this.inspections.find(i => i.id === id);
  }

  nextInspectionId(): string {
    this.inspectionSeq += 1;
    return `IN-${this.inspectionSeq}`;
  }

  nextWorkOrderId(): string {
    this.workOrderSeq += 1;
    return `WO-${this.workOrderSeq}`;
  }

  issueToken(userId: string): string {
    const token = `tok_${userId}_${Math.random().toString(36).slice(2, 10)}`;
    this.tokens.set(token, userId);
    return token;
  }
}

export class TenantRegistry {
  private tenants = new Map<string, TenantState>();

  get(tenant: string): TenantState {
    return this.tenants.get(tenant) ?? this.reset(tenant);
  }

  reset(tenant: string): TenantState {
    const state = new TenantState();
    this.tenants.set(tenant, state);
    return state;
  }

  count(): number {
    return this.tenants.size;
  }
}
