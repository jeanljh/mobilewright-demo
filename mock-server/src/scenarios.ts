export type Scenario =
  | { type: 'error'; status: number; code?: string; message?: string; times?: number }
  | { type: 'latency'; delayMs: number; times?: number }
  // No reply, and the request is never handled.
  | { type: 'network'; times?: number }
  | { type: 'empty'; times?: number }
  // Fails the first `failTimes` calls, then recovers.
  | { type: 'flaky'; failTimes: number; status?: number }
  // `network` on every route, until cleared.
  | { type: 'offline' }
  // The request is handled and saved, but the reply is lost.
  | { type: 'drop-response'; times?: number };

interface ScenarioRule {
  route: string;
  scenario: Scenario;
  hits: number;
}

export const ANY_ROUTE = '*';

export const routeKey = (method: string, url: string): string => `${method.toUpperCase()} ${url}`;

export class ScenarioRegistry {
  private rules = new Map<string, ScenarioRule>();

  set(route: string, scenario: Scenario): ScenarioRule {
    const rule = { route, scenario, hits: 0 };
    this.rules.set(route, rule);
    return rule;
  }

  clear(): void {
    this.rules.clear();
  }

  take(route: string): Scenario | undefined {
    const rule = this.rules.get(ANY_ROUTE) ?? this.rules.get(route);
    if (!rule) {
      return undefined;
    }
    rule.hits += 1;
    const s = rule.scenario;
    if (s.type === 'offline') {
      return s;
    }
    if (s.type === 'flaky') {
      return rule.hits > s.failTimes ? undefined : s;
    }
    if (s.times !== undefined && rule.hits >= s.times) {
      this.rules.delete(rule.route);
    }
    return s;
  }
}
