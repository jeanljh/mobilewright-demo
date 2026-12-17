import { DEFAULT_PASSWORD } from '../../mock-server/src/seed';

export const APP_ID = 'com.windcheck';

export const MOCK_PORT = Number(process.env.MOCK_PORT ?? 4010);
export const MOCK_URL = `http://127.0.0.1:${MOCK_PORT}`;

export const USERS = {
  technician: 'tech@windcheck.test',
  supervisor: 'supervisor@windcheck.test',
  locked: 'locked@windcheck.test',
} as const;

export const PASSWORD = DEFAULT_PASSWORD;
