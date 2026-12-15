import "server-only";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomBytes } from "node:crypto";
import { firestore } from "./firebase/admin";
import { backendMode, BackendNotConfiguredError } from "./firebase/config";

/**
 * The small part of Firestore this shop uses, written as plain types. The real Firestore (production) and a file
 * database (for trying the admin on a computer, LOCAL_DATABASE=1) both answer to it, so every module in src/server is
 * written once and works with either.
 */
export type Doc = Record<string, unknown>;

export interface Snap {
  id: string;
  exists: boolean;
  data(): Doc | undefined;
}

export interface Ref {
  id: string;
  get(): Promise<Snap>;
  set(data: Doc): Promise<unknown>;
  update(patch: Doc): Promise<unknown>;
  create(data: Doc): Promise<unknown>;
  delete(): Promise<unknown>;
}

export interface QuerySnap {
  docs: Snap[];
  empty: boolean;
  size: number;
}

export interface Query {
  where(field: string, op: "==" | ">=" | "<=" | ">" | "<", value: unknown): Query;
  orderBy(field: string, direction?: "asc" | "desc"): Query;
  limit(n: number): Query;
  get(): Promise<QuerySnap>;
}

export interface Col extends Query {
  doc(id?: string): Ref;
}

export interface Tx {
  get(ref: Ref): Promise<Snap>;
  getAll(...refs: Ref[]): Promise<Snap[]>;
  set(ref: Ref, data: Doc): Tx;
  update(ref: Ref, patch: Doc): Tx;
  create(ref: Ref, data: Doc): Tx;
  delete(ref: Ref): Tx;
}

export interface Db {
  collection(name: string): Col;
  runTransaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T>;
}

/* ------------------------------------------------------------------ file database */

type Rows = Map<string, Doc>;
const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

const ALREADY_EXISTS = () => Object.assign(new Error("Document already exists."), { code: 6 });
const NOT_FOUND = () => Object.assign(new Error("Document not found."), { code: 5 });

/** `update({ "a.b": 1 })` writes into a nested field, as Firestore does. */
function applyPatch(target: Doc, patch: Doc): Doc {
  const out = clone(target);
  for (const [path, value] of Object.entries(patch)) {
    const parts = path.split(".");
    let node = out as Record<string, unknown>;
    for (const part of parts.slice(0, -1)) {
      if (typeof node[part] !== "object" || node[part] === null) node[part] = {};
      node = node[part] as Record<string, unknown>;
    }
    if (value === undefined) delete node[parts[parts.length - 1]];
    else node[parts[parts.length - 1]] = clone(value);
  }
  return out;
}

const compare = (a: unknown, b: unknown): number => {
  if (a === b) return 0;
  if (a === undefined || a === null) return -1;
  if (b === undefined || b === null) return 1;
  return (a as number | string) < (b as number | string) ? -1 : 1;
};

class FileDb implements Db {
  private tables = new Map<string, Rows>();
  private loaded = false;
  private chain: Promise<unknown> = Promise.resolve();
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly path: string;

  constructor(path: string) {
    this.path = path;
  }

  private load(): void {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const raw = JSON.parse(readFileSync(this.path, "utf8")) as Record<string, Record<string, Doc>>;
      for (const [name, rows] of Object.entries(raw)) this.tables.set(name, new Map(Object.entries(rows)));
    } catch {
      /* a new database */
    }
  }

  private save(): void {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      const out: Record<string, Record<string, Doc>> = {};
      for (const [name, rows] of this.tables) out[name] = Object.fromEntries(rows);
      try {
        mkdirSync(dirname(this.path), { recursive: true });
        const temp = `${this.path}.${process.pid}.tmp`;
        writeFileSync(temp, JSON.stringify(out));
        renameSync(temp, this.path);
      } catch (e) {
        console.error("[local-db] could not save the file database:", e);
      }
    }, 150);
  }

  rows(name: string): Rows {
    this.load();
    let rows = this.tables.get(name);
    if (!rows) this.tables.set(name, (rows = new Map()));
    return rows;
  }

  commit(): void {
    this.save();
  }

  snap(name: string, id: string): Snap {
    const data = this.rows(name).get(id);
    return { id, exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)) };
  }

  collection(name: string): Col {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- the refs below outlive this call and read the store
    const self = this;
    const ref = (id: string): Ref => ({
      id,
      get: async () => self.snap(name, id),
      set: async (data) => {
        self.rows(name).set(id, clone(data));
        self.commit();
      },
      update: async (patch) => {
        const cur = self.rows(name).get(id);
        if (!cur) throw NOT_FOUND();
        self.rows(name).set(id, applyPatch(cur, patch));
        self.commit();
      },
      create: async (data) => {
        if (self.rows(name).has(id)) throw ALREADY_EXISTS();
        self.rows(name).set(id, clone(data));
        self.commit();
      },
      delete: async () => {
        self.rows(name).delete(id);
        self.commit();
      },
    });
    const query = (filters: [string, string, unknown][], order: [string, "asc" | "desc"] | null, max: number): Query => ({
      where: (field, op, value) => query([...filters, [field, op, value]], order, max),
      orderBy: (field, direction = "asc") => query(filters, [field, direction], max),
      limit: (n) => query(filters, order, n),
      get: async () => {
        let list = [...self.rows(name).entries()].filter(([, d]) =>
          filters.every(([field, op, value]) => {
            const v = d[field];
            if (op === "==") return JSON.stringify(v) === JSON.stringify(value);
            if (v === undefined || v === null) return false;
            const c = compare(v, value);
            return op === ">=" ? c >= 0 : op === "<=" ? c <= 0 : op === ">" ? c > 0 : c < 0;
          })
        );
        if (order) {
          const [field, direction] = order;
          list.sort(([, a], [, b]) => compare(a[field], b[field]) * (direction === "desc" ? -1 : 1));
        }
        if (max < Infinity) list = list.slice(0, max);
        const docs = list.map(([id]) => self.snap(name, id));
        return { docs, empty: docs.length === 0, size: docs.length };
      },
    });
    return { ...query([], null, Infinity), doc: (id = randomBytes(10).toString("hex")) => ref(id) };
  }

  /** Transactions run one at a time and are all-or-nothing, which is enough for one process. */
  runTransaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
    const run = async (): Promise<T> => {
      const writes: (() => void)[] = [];
      const pending = new Map<string, Doc | null>();
      const key = (r: Ref) => `${(r as unknown as { __col: string }).__col}/${r.id}`;
      const tx: Tx = {
        get: async (r) => {
          const c = (r as unknown as { __col: string }).__col;
          return this.snap(c, r.id);
        },
        getAll: async (...refs) => refs.map((r) => this.snap((r as unknown as { __col: string }).__col, r.id)),
        set: (r, data) => {
          const c = (r as unknown as { __col: string }).__col;
          writes.push(() => this.rows(c).set(r.id, clone(data)));
          pending.set(key(r), data);
          return tx;
        },
        update: (r, patch) => {
          const c = (r as unknown as { __col: string }).__col;
          writes.push(() => {
            const cur = this.rows(c).get(r.id);
            if (!cur) throw NOT_FOUND();
            this.rows(c).set(r.id, applyPatch(cur, patch));
          });
          return tx;
        },
        create: (r, data) => {
          const c = (r as unknown as { __col: string }).__col;
          writes.push(() => {
            if (this.rows(c).has(r.id)) throw ALREADY_EXISTS();
            this.rows(c).set(r.id, clone(data));
          });
          return tx;
        },
        delete: (r) => {
          const c = (r as unknown as { __col: string }).__col;
          writes.push(() => void this.rows(c).delete(r.id));
          return tx;
        },
      };
      const result = await fn(tx);
      // all or nothing: remember the old rows so a failing write puts everything back
      const backup = new Map([...this.tables].map(([n, r]) => [n, new Map(r)]));
      try {
        for (const w of writes) w();
      } catch (e) {
        this.tables = backup;
        throw e;
      }
      this.commit();
      return result;
    };
    const next = this.chain.then(run, run);
    this.chain = next.catch(() => undefined);
    return next;
  }
}

/** A collection handle that remembers its name, so a transaction can tell which table a reference belongs to. */
function tagged(db: FileDb): Db {
  return {
    collection: (name) => {
      const col = db.collection(name);
      const doc = (id?: string): Ref => Object.assign(col.doc(id), { __col: name });
      return { ...col, doc };
    },
    runTransaction: (fn) => db.runTransaction(fn),
  };
}

/* --------------------------------------------------------------------- the handle */

const shared = globalThis as typeof globalThis & { __osDb?: Db; __osDbMode?: string };

/** The database handle used by every module in src/server. */
export function db(): Db {
  const mode = backendMode();
  if (mode === "off") throw new BackendNotConfiguredError();
  if (shared.__osDb && shared.__osDbMode === mode) return shared.__osDb;
  if (mode === "local") {
    shared.__osDb = tagged(new FileDb(process.env.LOCAL_DATABASE_FILE || join(process.cwd(), ".data", "shop-db.json")));
  } else {
    shared.__osDb = firestore() as unknown as Db;
  }
  shared.__osDbMode = mode;
  return shared.__osDb;
}

/** The documents of a query result as typed rows. */
export const rowsOf = <T>(q: QuerySnap): T[] => q.docs.map((d) => d.data() as unknown as T);

/** One document as a typed value, or null when it does not exist. */
export const valueOf = <T>(s: Snap): T | null => (s.exists ? (s.data() as unknown as T) : null);
