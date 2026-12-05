import 'dotenv/config';
import app from './app';
import { connectDB, disconnectDB } from './config/db';
import { bootstrapAdmin } from './utils/bootstrapAdmin';

const PORT = Number(process.env.PORT) || 5000;

async function startServer(): Promise<void> {
  await connectDB();
  await bootstrapAdmin();

  const server = app.listen(PORT, () => {
    console.log(`Caspian Horizon Hotel API running on port ${PORT}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`${signal} received. Shutting down gracefully...`);

    server.close(() => {
      void disconnectDB()
        .catch((error: unknown) => {
          console.error('Error while disconnecting from MongoDB:', error);
        })
        .finally(() => {
          process.exit(0);
        });
    });

    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

startServer().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
