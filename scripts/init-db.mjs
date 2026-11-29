import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const path = process.env.SQLITE_PATH?.trim();
if (!path || path === ":memory:") {
  throw new Error("Set SQLITE_PATH to a persistent SQLite file.");
}

mkdirSync(dirname(path), { recursive: true });
const db = new DatabaseSync(path);
const migrations = new URL("../db/migrations/", import.meta.url);

try {
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;");
  const files = readdirSync(migrations).filter((file) => /^\d{3}_.*\.sql$/.test(file)).sort();
  for (const [index, file] of files.entries()) {
    const version = index + 1;
    if (Number(file.slice(0, 3)) !== version) throw new Error("Migration numbers must be consecutive.");
    db.exec("BEGIN IMMEDIATE");
    try {
      const current = db.prepare("PRAGMA user_version").get().user_version;
      if (version > current) {
        db.exec(readFileSync(new URL(file, migrations), "utf8"));
        db.exec(`PRAGMA user_version = ${version}`);
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  if (process.argv.includes("--seed-demo")) {
    db.exec(readFileSync(new URL("../db/seed-demo.sql", import.meta.url), "utf8"));
  }
} finally {
  db.close();
}
