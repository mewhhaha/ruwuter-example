import { DurableObject } from "cloudflare:workers";
import {
  type DemoAction,
  type DemoLine,
  type DemoState,
  emptyDemo,
  sessionBytes,
  sessionCapacity,
  updateDemo,
} from "../app/utils/demo.ts";

type Lease = { slot: number; generation: number; token: string };

const fitsSession = (data: string) => new TextEncoder().encode(data).byteLength <= sessionBytes;

export class DemoRegistry extends DurableObject {
  claim(token: string | undefined, admit: boolean): { lease: Lease; fresh: boolean } | null {
    const { sql } = this.ctx.storage;
    return this.ctx.storage.transactionSync(() => {
      sql.exec(`CREATE TABLE IF NOT EXISTS slots (
        slot INTEGER PRIMARY KEY, generation INTEGER NOT NULL,
        token TEXT NOT NULL UNIQUE, used INTEGER NOT NULL
      )`);
      sql.exec("CREATE INDEX IF NOT EXISTS slots_by_use ON slots(used)");
      const nextUse = sql
        .exec<{ used: number }>("SELECT COALESCE(MAX(used), 0) + 1 AS used FROM slots")
        .one().used;
      if (token) {
        const lease = sql
          .exec<Lease>("SELECT slot, generation, token FROM slots WHERE token = ?", token)
          .toArray()[0];
        if (lease) {
          sql.exec("UPDATE slots SET used = ? WHERE slot = ?", nextUse, lease.slot);
          return { lease, fresh: false };
        }
      }
      if (!admit) return null;
      const oldest = sql
        .exec<{ slot: number; generation: number; count: number }>(
          "SELECT slot, generation, (SELECT COUNT(*) FROM slots) AS count FROM slots ORDER BY used LIMIT 1",
        )
        .toArray()[0];
      const count = oldest?.count ?? 0;
      const lease =
        count < sessionCapacity
          ? { slot: count, generation: 1, token: crypto.randomUUID() }
          : { slot: oldest.slot, generation: oldest.generation + 1, token: crypto.randomUUID() };
      sql.exec(
        `INSERT INTO slots (slot, generation, token, used) VALUES (?, ?, ?, ?)
        ON CONFLICT(slot) DO UPDATE SET generation = excluded.generation, token = excluded.token, used = excluded.used`,
        lease.slot,
        lease.generation,
        lease.token,
        nextUse,
      );
      return { lease, fresh: true };
    });
  }
}

export class DemoSession extends DurableObject {
  access(generation: number, seed: DemoLine[], action?: DemoAction) {
    const { sql } = this.ctx.storage;
    return this.ctx.storage.transactionSync(() => {
      sql.exec(
        "CREATE TABLE IF NOT EXISTS demo (id INTEGER PRIMARY KEY, generation INTEGER, data TEXT)",
      );
      const current = sql
        .exec<{ generation: number; data: string }>(
          "SELECT generation, data FROM demo WHERE id = 1",
        )
        .toArray()[0];
      if (current && current.generation > generation) return null;
      // Reusing a slot replaces its data. Requests from older leases cannot overwrite it.
      let existing = current?.generation === generation ? current.data : undefined;
      if (existing === undefined) {
        const sample = JSON.stringify(emptyDemo(seed));
        existing = fitsSession(sample) ? sample : JSON.stringify(emptyDemo());
      }
      const state = JSON.parse(existing) as DemoState;
      if (!action && current?.generation === generation) return { state, notice: undefined };
      const [next, notice] = action ? updateDemo(state, action) : ([state, undefined] as const);
      const data = JSON.stringify(next);
      const withinLimit = fitsSession(data);
      const stored = withinLimit ? data : existing;
      if (!current || current.generation !== generation || current.data !== stored) {
        sql.exec(
          `INSERT INTO demo VALUES (1, ?, ?)
          ON CONFLICT(id) DO UPDATE SET generation = excluded.generation, data = excluded.data`,
          generation,
          stored,
        );
      }
      return {
        state: withinLimit ? next : (JSON.parse(existing) as DemoState),
        notice: withinLimit ? notice : ("limit" as const),
      };
    });
  }
}
