import Database from 'better-sqlite3';
import { DB_PATH } from '$env/static/private';
import type { Track } from './types';

const db = new Database(DB_PATH, { verbose: console.log });

export function getRandomRun() {
  var sql = `
  SELECT run_id FROM runs WHERE version=='0.0' ORDER BY RANDOM() LIMIT 1;
  `;
  var run_id = db.prepare(sql).get().run_id;
  sql = `
  SELECT review_id FROM reviews ORDER BY RANDOM() LIMIT 1;
  `
  var review = db.prepare(sql).get().review_id
  sql = `
    SELECT
      SUM(relevant) OVER (
        ORDER BY screened_order
      ) AS y
      from ordered_records WHERE run_id = ? AND review_id = ? ORDER BY screened_order
  `
  var run = db.prepare(sql).all(run_id, review)
  if (run.length==0) {
    run = getRandomRun()
  }
  return run
}
