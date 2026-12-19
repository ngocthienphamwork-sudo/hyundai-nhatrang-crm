import pg from "pg";
import { type State } from "./core";
import { randomBytes, scryptSync } from "node:crypto";
if (!process.env.DATABASE_URL) process.loadEnvFile();
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 12,
});
export function hash(p: string, s = randomBytes(16).toString("hex")) {
  return (
    s +
    ":" +
    scryptSync(p, s, 64, { N: 32768, maxmem: 67108864 }).toString("hex")
  );
}
export async function tx<T>(
  fn: (s: State, db: pg.PoolClient) => Promise<T> | T,
  id = "NT",
  read = false,
) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const s: State = (
      await db.query(
        "select state from branches where id=$1" + (read ? "" : " for update"),
        [id],
      )
    ).rows[0].state;
    const before = read ? "" : JSON.stringify(s);
    const out = await fn(s, db);
    if (!read && before !== JSON.stringify(s))
      await db.query("update branches set state=$2 where id=$1", [id, s]);
    await db.query("COMMIT");
    return out;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  } finally {
    db.release();
  }
}
