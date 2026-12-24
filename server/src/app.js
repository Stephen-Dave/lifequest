import MongoStore from 'connect-mongo';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { handleErrors, notFound } from './middleware/errors.js';
import { requireUser } from './middleware/requireUser.js';
import { analyticsRoutes } from './modules/analytics/routes.js';
import { authRoutes } from './modules/auth/routes.js';
import { circleRoutes } from './modules/circle/routes.js';
import { dashboardRoutes } from './modules/dashboard/routes.js';
import { entertainmentRoutes } from './modules/entertainment/routes.js';
import { financeRoutes } from './modules/finance/routes.js';
import { goalsRoutes } from './modules/goals/routes.js';
import { habitsRoutes } from './modules/habits/routes.js';
import { learningRoutes } from './modules/learning/routes.js';
import { lifestyleRoutes } from './modules/lifestyle/routes.js';
import { tasksRoutes } from './modules/tasks/routes.js';
import { typesRoutes } from './modules/types/routes.js';

const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

/** Builds the API. Expects Mongoose to be connected, and shares its connection for sessions. */
export function createApp({ config, mongoClient, maxFailedAttempts }) {
  const app = express();
  const { name, ...cookie } = {
    name: 'lifequest.sid',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
    maxAge: THIRTY_DAYS,
  };

  // Hosting puts one proxy in front of the app. Secure cookies and rate limits rely on this.
  if (config.isProduction) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(
    session({
      name,
      cookie,
      secret: config.sessionSecret,
      store: MongoStore.create({ client: mongoClient, stringify: false }),
      resave: false,
      saveUninitialized: false,
      rolling: true,
    }),
  );

  app.use(
    '/api',
    authRoutes({
      allowRegistration: config.allowRegistration,
      sessionCookie: { name, ...cookie },
      maxFailedAttempts,
    }),
  );

  app.use('/api/tasks', requireUser, tasksRoutes());
  app.use('/api/habits', requireUser, habitsRoutes());
  app.use('/api/goals', requireUser, goalsRoutes());
  app.use('/api/learning', requireUser, learningRoutes());
  app.use('/api/finance', requireUser, financeRoutes());
  app.use('/api/lifestyle', requireUser, lifestyleRoutes());
  app.use('/api/entertainment', requireUser, entertainmentRoutes());
  app.use('/api/types', requireUser, typesRoutes());
  app.use('/api/analytics', requireUser, analyticsRoutes());
  app.use('/api/circle', requireUser, circleRoutes());
  app.use('/api/dashboard', requireUser, dashboardRoutes());

  app.use(notFound);
  app.use(handleErrors);
  return app;
}
