import pg from "pg";
import { z } from "zod";

const config = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(?:ql)?$/ }).optional(),
}).safeParse(process.env);

if (!config.success) {
  throw new Error("DATABASE_URL must be a PostgreSQL connection URL.");
}

export const database = config.data.DATABASE_URL
  ? new pg.Pool({ connectionString: config.data.DATABASE_URL, connectionTimeoutMillis: 5000 })
  : undefined;

database?.on("error", (error) => {
  console.error("Idle PostgreSQL connection failed", { name: error.name });
});
