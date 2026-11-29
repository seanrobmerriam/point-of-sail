import { createHash, randomBytes, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { z } from "zod";

const input = z.tuple([z.string().min(1), z.email(), z.enum(["cashier", "manager"])])
  .safeParse(process.argv.slice(2));
const path = process.env.SQLITE_PATH?.trim();
if (!input.success || !path || path === ":memory:") {
  console.error("Usage: set SQLITE_PATH and run node scripts/provision-operator.mjs <location-id> <email> <cashier|manager>");
  process.exit(1);
}

const [locationId, email, role] = input.data;
const key = randomBytes(32).toString("hex");
const keyHash = createHash("sha256").update(key).digest("hex");
const db = new DatabaseSync(path);

try {
  db.exec("PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE");
  const operator = db.prepare(`
    INSERT INTO operators (id, email) VALUES (?, ?)
    ON CONFLICT (email) DO UPDATE SET email = excluded.email
    RETURNING id
  `).get(randomUUID(), email.toLowerCase());
  db.prepare(`
    INSERT INTO location_operators (location_id, operator_id, role) VALUES (?, ?, ?)
    ON CONFLICT (location_id, operator_id) DO UPDATE SET role = excluded.role
  `).run(locationId, operator.id, role);
  db.prepare("DELETE FROM operator_access_keys WHERE location_id = ? AND operator_id = ?").run(locationId, operator.id);
  db.prepare("INSERT INTO operator_access_keys VALUES (?, ?, ?)").run(keyHash, locationId, operator.id);
  db.exec("COMMIT");
  console.log(key);
} catch (error) {
  console.error("Operator provisioning failed.", error?.code ?? "");
  process.exitCode = 1;
} finally {
  db.close();
}
