import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Game } from '../entities/Game';
import { Prediction } from '../entities/Prediction';
import { env } from './env';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.database.host,
  port: env.database.port,
  database: env.database.name,
  username: env.database.user,
  password: env.database.password,
  synchronize: env.nodeEnv !== 'production',
  logging: env.nodeEnv === 'development',
  entities: [User, Game, Prediction],
});
