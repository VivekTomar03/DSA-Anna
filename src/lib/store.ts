// One small document store with two backends: MongoDB when MONGODB_URI is set,
// otherwise a JSON file, so the app runs with no setup.
import "server-only";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Db } from "mongodb";

export type Collection = "users" | "attempts" | "mocks" | "cache" | "questions" | "customQuestions" | "folders";
export type Query = Record<string, string | number | boolean>;

export interface Store {
  find<T>(collection: Collection, query?: Query): Promise<T[]>;
  findOne<T>(collection: Collection, query: Query): Promise<T | null>;
  /** Reads the current document, applies `mutate`, writes the result. Inserts when nothing matched. */
  update<T>(collection: Collection, query: Query, mutate: (current: T | null) => T): Promise<T>;
  remove(collection: Collection, query: Query): Promise<void>;
}

export function dataDir(): string {
  const custom = process.env.TECHDSA_DATA_DIR;
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), custom || ".data");
}

// Route handlers and pages can load separate copies of this module, so shared state lives on globalThis.
const shared = globalThis as unknown as {
  techDsaQueue?: Promise<unknown>;
  techDsaMongo?: Promise<Db>;
};

function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = (shared.techDsaQueue ?? Promise.resolve()).then(task, task);
  shared.techDsaQueue = run.catch(() => {});
  return run;
}

type Data = Partial<Record<Collection, Record<string, unknown>[]>>;

const matches = (doc: Record<string, unknown>, query: Query) =>
  Object.entries(query).every(([key, value]) => doc[key] === value);

class FileStore implements Store {
  private get file() {
    return path.join(dataDir(), "db.json");
  }

  private async load(): Promise<Data> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as Data;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw error;
    }
  }

  private async save(data: Data) {
    await fs.mkdir(dataDir(), { recursive: true });
    const temp = `${this.file}.${randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(temp, JSON.stringify(data));
    // Windows can briefly refuse the rename while a virus scanner holds the file.
    for (let attempt = 0; ; attempt++) {
      try {
        await fs.rename(temp, this.file);
        return;
      } catch (error) {
        if (attempt === 5) throw error;
        await new Promise((resolve) => setTimeout(resolve, 40 * (attempt + 1)));
      }
    }
  }

  find<T>(collection: Collection, query: Query = {}) {
    return serial(async () => ((await this.load())[collection] ?? []).filter((doc) => matches(doc, query)) as T[]);
  }

  async findOne<T>(collection: Collection, query: Query) {
    return (await this.find<T>(collection, query))[0] ?? null;
  }

  update<T>(collection: Collection, query: Query, mutate: (current: T | null) => T) {
    return serial(async () => {
      const data = await this.load();
      const docs = (data[collection] ??= []);
      const index = docs.findIndex((doc) => matches(doc, query));
      const next = mutate(index === -1 ? null : (docs[index] as T));
      if (index === -1) docs.push(next as Record<string, unknown>);
      else docs[index] = next as Record<string, unknown>;
      await this.save(data);
      return next;
    });
  }

  remove(collection: Collection, query: Query) {
    return serial(async () => {
      const data = await this.load();
      data[collection] = (data[collection] ?? []).filter((doc) => !matches(doc, query));
      await this.save(data);
    });
  }
}

class MongoStore implements Store {
  private db(): Promise<Db> {
    shared.techDsaMongo ??= (async () => {
      const { MongoClient } = await import("mongodb");
      const client = await new MongoClient(process.env.MONGODB_URI!).connect();
      return client.db(process.env.MONGODB_DB || "tech_dsa");
    })().catch((error) => {
      shared.techDsaMongo = undefined;
      throw error;
    });
    return shared.techDsaMongo;
  }

  async find<T>(collection: Collection, query: Query = {}) {
    const db = await this.db();
    return (await db.collection(collection).find(query, { projection: { _id: 0 } }).toArray()) as T[];
  }

  async findOne<T>(collection: Collection, query: Query) {
    const db = await this.db();
    return (await db.collection(collection).findOne(query, { projection: { _id: 0 } })) as T | null;
  }

  // Serialised within this process. Several app servers would need a version check here.
  update<T>(collection: Collection, query: Query, mutate: (current: T | null) => T) {
    return serial(async () => {
      const next = mutate(await this.findOne<T>(collection, query));
      const db = await this.db();
      await db.collection(collection).replaceOne(query, next as Record<string, unknown>, { upsert: true });
      return next;
    });
  }

  async remove(collection: Collection, query: Query) {
    const db = await this.db();
    await db.collection(collection).deleteMany(query);
  }
}

export const store: Store = process.env.MONGODB_URI ? new MongoStore() : new FileStore();
