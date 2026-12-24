import path from 'node:path';
import express, { Router } from 'express';
import { notFound } from './middleware/errors.js';

/** Serves the built app. Any address that is not a file or the API opens it. */
export function clientRoutes(folder) {
  const router = Router();
  // These names change whenever their contents do, so browsers can keep them.
  router.use(
    '/assets',
    express.static(path.join(folder, 'assets'), {
      immutable: true,
      maxAge: '1y',
    }),
    notFound,
  );
  router.use(express.static(folder, { index: false }));
  router.get(/^\/(?!api(\/|$))/, (req, res) => {
    // Checked each time, so a new version shows straight away.
    res.set('Cache-Control', 'no-cache').sendFile(path.join(folder, 'index.html'));
  });
  return router;
}
