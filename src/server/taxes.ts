import { getRequestEvent } from "solid-js/web";
import { z } from "zod";
import { database } from "./db";
import { getOperatorSession } from "./operator-session";

const percent = z.string().trim().regex(/^\d{1,3}(?:\.\d{1,2})?$/).transform((value) => {
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}).pipe(z.number().int().min(0).max(10000));

export async function readTaxSettings() {
  const operator = await getOperatorSession();
  if (!database || !operator) return null;
  const rate = database.prepare(
    "SELECT rate_basis_points AS rate FROM tax_settings WHERE location_id = ?",
  ).get(operator.locationId);
  return {
    locationName: operator.locationName,
    canEdit: operator.role === "manager",
    rateBasisPoints: (rate?.rate as number | undefined) ?? null,
  };
}

export async function saveTaxSettings(form: FormData | URLSearchParams) {
  const request = getRequestEvent()?.request;
  if (!request || request.headers.get("origin") !== new URL(request.url).origin) {
    return { error: "This request is not allowed." };
  }

  const operator = await getOperatorSession();
  if (!database || operator?.role !== "manager") {
    return { error: "A manager session is required." };
  }

  const values = form instanceof FormData || form instanceof URLSearchParams ? form.getAll("rate") : [];
  const rate = percent.safeParse(values.length === 1 ? values[0] : undefined);
  if (!rate.success) return { error: "Enter a rate from 0 to 100 with up to two decimal places." };

  database.prepare(`
    INSERT INTO tax_settings (location_id, rate_basis_points) VALUES (?, ?)
    ON CONFLICT (location_id) DO UPDATE SET rate_basis_points = excluded.rate_basis_points
  `).run(operator.locationId, rate.data);
  return { saved: true };
}
