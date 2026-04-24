export default () => ({
  app: {
    name: process.env.APP_NAME || 'timeoff-microservice',
    env: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT || 3000),
  },
  database: {
    path: process.env.DB_PATH || './data/timeoff.db',
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'replace-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'replace-refresh-me',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  mockHcm: {
    failureRate: Number(process.env.MOCK_HCM_FAILURE_RATE || 0.15),
  },
  sync: {
    maxRetries: Number(process.env.SYNC_MAX_RETRIES || 3),
    retryDelayMs: Number(process.env.SYNC_RETRY_DELAY_MS || 300),
  },
});
