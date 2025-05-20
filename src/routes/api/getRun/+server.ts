import { getRandomRun } from '$lib/server/db';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET = (() => {
  const run = getRandomRun()
  return json(run);
}) satisfies RequestHandler;


