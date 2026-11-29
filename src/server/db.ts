import { DatabaseSync } from "node:sqlite";
import { z } from "zod";

const config = z.object({ SQLITE_PATH: z.string().trim().min(1).optional() }).safeParse(process.env);
if (!config.success) throw new Error("SQLITE_PATH must be a non-empty file path.");

export const database = config.data.SQLITE_PATH
  ? new DatabaseSync(config.data.SQLITE_PATH)
  : undefined;

database?.exec("PRAGMA busy_timeout = 5000");
