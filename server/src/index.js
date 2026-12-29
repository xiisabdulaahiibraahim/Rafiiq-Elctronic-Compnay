import app from './app.js';
import { config } from './config.js';
import { prisma } from './utils/prisma.js';

const server = app.listen(config.port, () => {
  console.log(`RAFIIQ API listening on port ${config.port}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use. Set a different PORT in .env.`);
    process.exit(1);
  }
  throw err;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}
