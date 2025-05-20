import { getRandomRun } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load = (() => {
  const run = getRandomRun()

  return {
    run,
  };
}) satisfies PageServerLoad;
