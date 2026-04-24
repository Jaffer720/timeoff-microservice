import 'dotenv/config';
import { DataSource } from 'typeorm';
import {
  User,
  Employee,
  Balance,
  TimeOffRequest,
  SyncLog,
} from './entities/index.js';

export const sqliteDataSource = new DataSource({
  type: 'sqlite',
  database: process.env.DB_PATH || './data/timeoff.db',
  entities: [User, Employee, Balance, TimeOffRequest, SyncLog],
  synchronize: (process.env.DB_SYNCHRONIZE || 'false') === 'true',
  logging: false,
});

export default sqliteDataSource;
