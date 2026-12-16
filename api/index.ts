import type { Request, Response } from 'express';
import app from '../server.ts';
import { initSentry } from '../src/server/observability.ts';

let sentryInitialized = false;

export default async function handler(req: Request, res: Response) {
  if (!sentryInitialized) {
    sentryInitialized = true;
    await initSentry();
  }
  return app(req, res);
}
