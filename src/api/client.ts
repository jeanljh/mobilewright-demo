import type {
  ApiError,
  Inspection,
  InspectionSubmission,
  InspectionWithOrder,
  User,
  WorkOrder,
} from '../../shared/apiTypes';
import { useSession } from '../store/session';

const TIMEOUT_MS = 15_000;

export class RequestError extends Error {
  constructor(readonly status: number, readonly body: ApiError) {
    super(body.message);
  }
}

/** No reply at all, so the request may or may not have arrived. */
export class NetworkError extends Error {
  constructor() {
    super('No connection to the server.');
  }
}

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const { apiUrl, tenant, token } = useSession.getState();
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        'x-tenant': tenant,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: abort.signal,
    });
  } catch {
    throw new NetworkError();
  } finally {
    clearTimeout(timer);
  }
  const payload = await response.json().catch(() => undefined);
  if (!response.ok) {
    // A late 401 for an earlier session must not sign out the current one.
    if (response.status === 401 && token && useSession.getState().token === token) {
      useSession.getState().signOut('Your session has expired. Sign in again.');
    }
    throw new RequestError(response.status, payload ?? { code: 'UNKNOWN', message: 'Something went wrong.' });
  }
  return payload as T;
}

export async function retryOnNetworkError<T>(task: () => Promise<T>, attempts = 3, delayMs = 1_000) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (!(error instanceof NetworkError) || attempt === attempts) {
        throw error;
      }
      await new Promise<void>(resolve => setTimeout(resolve, delayMs));
    }
  }
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('POST', '/auth/login', { email, password }),
  me: () => request<User>('GET', '/me'),
  workOrders: () => request<WorkOrder[]>('GET', '/work-orders'),
  workOrder: (id: string) => request<WorkOrder>('GET', `/work-orders/${id}`),
  checkIn: (id: string, position: { latitude: number; longitude: number }) =>
    request<WorkOrder>('POST', `/work-orders/${id}/check-in`, position),
  passBriefing: (id: string) => request<WorkOrder>('POST', `/work-orders/${id}/briefing`),
  submitInspection: (submission: InspectionSubmission) =>
    request<Inspection>('POST', '/inspections', submission),
  pendingInspections: () => request<InspectionWithOrder[]>('GET', '/inspections'),
  inspection: (id: string) => request<InspectionWithOrder>('GET', `/inspections/${id}`),
  approve: (id: string) => request<Inspection>('POST', `/inspections/${id}/approve`),
  reject: (id: string, reason: string) =>
    request<Inspection>('POST', `/inspections/${id}/reject`, { reason }),
};

export const messageFor = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong.';
