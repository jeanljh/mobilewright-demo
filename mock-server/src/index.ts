import { buildServer } from './app';

const port = Number(process.env.MOCK_PORT ?? 4010);

buildServer({ logger: process.env.MOCK_LOG === '1' })
  // Loopback is enough for an emulator. Use MOCK_HOST=0.0.0.0 for a real device.
  .listen({ port, host: process.env.MOCK_HOST ?? '127.0.0.1' })
  .then(address => console.log(`WindCheck mock server on ${address}`))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
