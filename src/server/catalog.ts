import { z } from "zod";
import type { Product } from "../features/catalog/types";
import { database } from "./db";
import { getOperatorSession } from "./operator-session";
import { categories, products } from "./sample-catalog";

type RankedProduct = Product & { orders: number };
type Category = { id: string; name: string };

const demoLocation = "demo";
const categoryParam = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);

async function readCatalog(): Promise<{ categories: readonly Category[]; products: RankedProduct[]; isDemo: boolean }> {
  if (!database) {
    const names = new Map<string, string>(categories.map(({ id, name }) => [id, name]));
    return {
      categories,
      isDemo: true,
      products: products.map((product) => ({ ...product, categoryName: names.get(product.category)! })),
    };
  }

  const operator = await getOperatorSession().catch(() => {
    throw new Error("Operator session temporarily unavailable.");
  });

  type CatalogRow = Omit<RankedProduct, "id"> & { id: string | null };
  let rows: CatalogRow[];
  try {
    rows = database.prepare(`
    SELECT c.id AS category, c.name AS "categoryName", p.id, p.name,
      p.price_cents AS "priceCents",
      COALESCE(SUM(ol.quantity) FILTER (WHERE o.status = 'completed'), 0) AS orders
    FROM categories c
    JOIN locations l ON l.id = c.location_id
    LEFT JOIN products p ON p.location_id = c.location_id AND p.category_id = c.id AND p.active
    LEFT JOIN order_lines ol ON ol.location_id = p.location_id AND ol.product_id = p.id
    LEFT JOIN orders o ON o.location_id = ol.location_id AND o.id = ol.order_id
    WHERE c.location_id = ? AND (? OR l.is_demo)
    GROUP BY c.location_id, c.id, p.location_id, p.id
    ORDER BY c.display_order, c.id, p.display_order, p.id
    `).all(operator?.locationId ?? demoLocation, operator ? 1 : 0) as CatalogRow[];
  } catch (error) {
    console.error("SQLite catalog read failed", {
      code: error instanceof Error && "code" in error ? error.code : undefined,
    });
    throw new Error("Catalog temporarily unavailable.");
  }

  const categoryNames = new Map<string, string>();
  const rankedProducts: RankedProduct[] = [];
  for (const row of rows) {
    categoryNames.set(row.category, row.categoryName);
    if (row.id !== null) rankedProducts.push({ ...row, id: row.id });
  }
  return {
    categories: Array.from(categoryNames, ([id, name]) => ({ id, name })),
    products: rankedProducts,
    isDemo: !operator,
  };
}

function toProduct({ id, name, category, categoryName, priceCents }: RankedProduct): Product {
  return { id, name, category, categoryName, priceCents };
}

export async function readRegisterCatalog() {
  const catalog = await readCatalog();
  return {
    isDemo: catalog.isDemo,
    mostOrdered: catalog.products
      .toSorted((left, right) => right.orders - left.orders)
      .slice(0, 8)
      .map(toProduct),
    categories: catalog.categories.map(({ id, name }) => ({
      id,
      name,
      count: catalog.products.filter((product) => product.category === id).length,
    })),
  };
}

export async function readProducts(categoryInput: unknown) {
  const result = categoryParam.safeParse(categoryInput);
  const catalog = await readCatalog();
  const category = result.success ? catalog.categories.find(({ id }) => id === result.data) : undefined;
  return {
    isDemo: catalog.isDemo,
    category: category ?? null,
    products: catalog.products
      .filter((product) => !category || product.category === category.id)
      .map(toProduct),
  };
}
