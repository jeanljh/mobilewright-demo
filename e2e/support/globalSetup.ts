// Starts the mock server for the run, unless one is already listening.
import { buildServer } from '../../mock-server/src/app';
import { MOCK_PORT, MOCK_URL } from './env';

export default async function globalSetup() {
  const running = await fetch(`${MOCK_URL}/health`)
    .then(response => response.json() as Promise<{ service?: string }>)
    .catch(() => undefined);
  if (running?.service === 'windcheck-mock') {
    return undefined;
  }
  const server = buildServer();
  await server.listen({ port: MOCK_PORT, host: '127.0.0.1' });
  return async () => {
    await server.close();
  };
}
