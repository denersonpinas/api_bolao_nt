import 'reflect-metadata';
import path from 'path';
import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { AppDataSource } from './config/database';
import { env } from './config/env';
import routes from './routes';
import { errorHandler } from './middlewares/errorMiddleware';
import { GameService } from './services/gameService';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/api', routes);
app.use(errorHandler);

async function bootstrap(): Promise<void> {
  await AppDataSource.initialize();
  console.log('[DB] Database connected');

  const gameService = new GameService();

  try {
    await gameService.syncGames();
    console.log('[Sync] Initial games sync completed');
  } catch (error) {
    console.warn('[Sync] Initial sync failed — server will still start. Retrying at 6 AM.', error);
  }

  // Atualiza jogos todos os dias às 6h da manhã
  cron.schedule('0 6 * * *', async () => {
    console.log('[Cron] Syncing World Cup games...');
    try {
      await gameService.syncGames();
      console.log('[Cron] Games sync completed successfully');
    } catch (error) {
      console.error('[Cron] Error during games sync:', error);
    }
  });

  const server = app.listen(env.port, () => {
    console.log(`[Server] Running on http://localhost:${env.port}`);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[Server] Port ${env.port} already in use. Run: lsof -ti :${env.port} | xargs kill -9`);
    } else {
      console.error('[Server] Unexpected error:', error.message);
    }
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  console.error('[Fatal] Failed to start server:', error);
  process.exit(1);
});
