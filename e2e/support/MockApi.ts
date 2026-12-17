import type { Inspection, User, WorkOrder } from '../../shared/apiTypes';
import type { Scenario } from '../../mock-server/src/scenarios';
import type { JournalEntry } from '../../mock-server/src/state';
import { MOCK_URL } from './env';

export type Route = '*' | `${'GET' | 'POST'} /${string}`;

export class MockApi {
  constructor(readonly tenant: string) {}

  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${MOCK_URL}${path}`, {
      method,
      headers: {
        'x-tenant': this.tenant,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`Mock server ${method} ${path} -> ${response.status}: ${await response.text()}`);
    }
    return (await response.json()) as T;
  }

  reset() {
    return this.call('POST', '/__admin/reset');
  }

  createSession(email: string) {
    return this.call<{ token: string; user: User }>('POST', '/__admin/sessions', { email });
  }

  expireSessions() {
    return this.call('DELETE', '/__admin/sessions');
  }

  seedWorkOrder(order: Partial<WorkOrder> = {}) {
    return this.call<WorkOrder>('POST', '/__admin/work-orders', order);
  }

  updateWorkOrder(id: string, changes: Partial<WorkOrder>) {
    return this.call<WorkOrder>('PATCH', `/__admin/work-orders/${id}`, changes);
  }

  workOrder(id: string) {
    return this.call<WorkOrder>('GET', `/__admin/work-orders/${id}`);
  }

  inspectionsFor(workOrderId: string) {
    return this.call<Inspection[]>('GET', `/__admin/inspections?workOrderId=${workOrderId}`);
  }

  setScenario(route: Route, scenario: Scenario) {
    return this.call('POST', '/__admin/scenarios', { route, scenario });
  }

  clearScenarios() {
    return this.call('DELETE', '/__admin/scenarios');
  }

  /** Every request the app made, including ones that got no reply. */
  requests(route?: Route) {
    const query = route ? `?route=${encodeURIComponent(route)}` : '';
    return this.call<JournalEntry[]>('GET', `/__admin/requests${query}`);
  }
}
