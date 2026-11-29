import { randomUUID } from "node:crypto";
import { getRequestEvent } from "solid-js/web";
import { z } from "zod";
import { database } from "./db";
import { getOperatorSession } from "./operator-session";

const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const productInput = z.object({
  id: z.union([z.literal(""), id]),
  name: z.string().trim().min(1).max(100),
  category: id,
  price: z.string().regex(/^\d{1,5}(?:\.\d{1,2})?$/).transform((value) => {
    const [dollars, cents = ""] = value.split(".");
    return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  }),
  active: z.enum(["0", "1"]).transform(Number),
});

type AdminProduct = { id: string; name: string; category: string; priceCents: number; active: number };

export async function readProductAdmin(selection: unknown) {
  const operator = await getOperatorSession();
  if (!database || operator?.role !== "manager") return null;

  const categories = database.prepare(`
    SELECT id, name FROM categories WHERE location_id = ? ORDER BY display_order, id
  `).all(operator.locationId) as { id: string; name: string }[];
  const products = database.prepare(`
    SELECT id, name, category_id AS category, price_cents AS priceCents, active
    FROM products WHERE location_id = ? ORDER BY name, id
  `).all(operator.locationId) as AdminProduct[];
  const selectedId = id.safeParse(selection);

  return {
    locationName: operator.locationName,
    categories,
    products,
    selected: selectedId.success ? products.find((product) => product.id === selectedId.data) ?? null : null,
  };
}

export async function saveProduct(form: FormData | URLSearchParams) {
  const request = getRequestEvent()?.request;
  if (!request || request.headers.get("origin") !== new URL(request.url).origin) {
    return { error: "This request is not allowed." };
  }

  const operator = await getOperatorSession();
  if (!database || operator?.role !== "manager") return { error: "A manager session is required." };

  function field(name: string) {
    const values = form instanceof FormData || form instanceof URLSearchParams ? form.getAll(name) : [];
    return values.length === 1 ? values[0] : undefined;
  }

  const input = productInput.safeParse({
    id: field("id"),
    name: field("name"),
    category: field("category"),
    price: field("price"),
    active: field("active"),
  });
  if (!input.success) return { error: "Enter a name, category, and a valid price with up to two decimal places." };

  const { id: productId, name, category, price, active } = input.data;
  const location = operator.locationId;
  const categoryExists = database.prepare("SELECT 1 FROM categories WHERE location_id = ? AND id = ?").get(location, category);
  if (!categoryExists) return { error: "Choose a category at this location." };

  if (productId) {
    const result = database.prepare(`
      UPDATE products SET name = ?, category_id = ?, price_cents = ?, active = ?
      WHERE location_id = ? AND id = ?
    `).run(name, category, price, active, location, productId);
    if (!result.changes) return { error: "Product not found at this location." };
    return { id: productId };
  }

  const newId = randomUUID();
  database.prepare(`
    INSERT INTO products (location_id, id, category_id, name, price_cents, display_order, active)
    SELECT ?, ?, ?, ?, ?, COALESCE(MAX(display_order), 0) + 1, ?
    FROM products WHERE location_id = ?
  `).run(location, newId, category, name, price, active, location);
  return { id: newId };
}
