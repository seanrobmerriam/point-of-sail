import { getRequestEvent } from "solid-js/web";
import { z } from "zod";
import { database } from "./db";
import { getOperatorSession } from "./operator-session";

const locationName = z.string().trim().min(1).max(100);

export async function saveLocationName(form: FormData | URLSearchParams) {
  const request = getRequestEvent()?.request;
  if (!request || request.headers.get("origin") !== new URL(request.url).origin) {
    return { error: "This request is not allowed." };
  }

  const operator = await getOperatorSession();
  if (!database || operator?.role !== "manager") {
    return { error: "A manager session is required." };
  }

  const values = form instanceof FormData || form instanceof URLSearchParams ? form.getAll("name") : [];
  const name = locationName.safeParse(values.length === 1 ? values[0] : undefined);
  if (!name.success) return { error: "Enter a location name between 1 and 100 characters." };

  database.prepare("UPDATE locations SET name = ? WHERE id = ?").run(name.data, operator.locationId);
  return { saved: true };
}
