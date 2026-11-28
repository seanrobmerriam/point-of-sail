import { z } from "zod";
import type { Product } from "../features/catalog/types";
import { database } from "./db";
import { categories, products } from "./sample-catalog";

type RankedProduct = Product & { orders: number };
type Category = { id: string; name: string };

const demoLocation = "demo";
const categoryParam = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);

async function readDemoCatalog(): Promise<{ categories: readonly Category[]; products: RankedProduct[] }> {
  if (!database) {
    const names = new Map<string, string>(categories.map(({ id, name }) => [id, name]));
    return {
      categories,
      products: products.map((product) => ({ ...product, categoryName: names.get(product.category)! })),
    };
  }

  const [categoryRows, productRows] = await Promise.all([
    database.query<Category>(`
      SELECT c.id, c.name
      FROM categories c
      JOIN locations l ON l.id = c.location_id AND l.is_demo
      WHERE c.location_id = $1
      ORDER BY c.display_order, c.id
    `, [demoLocation]),
    database.query<RankedProduct>(`
      SELECT p.id, p.name, c.id AS category, c.name AS "categoryName",
        p.price_cents AS "priceCents",
        COALESCE(SUM(ol.quantity) FILTER (WHERE o.status = 'completed'), 0)::float8 AS orders
      FROM products p
      JOIN locations l ON l.id = p.location_id AND l.is_demo
      JOIN categories c ON c.location_id = p.location_id AND c.id = p.category_id
      LEFT JOIN order_lines ol ON ol.location_id = p.location_id AND ol.product_id = p.id
      LEFT JOIN orders o ON o.location_id = ol.location_id AND o.id = ol.order_id
      WHERE p.location_id = $1 AND p.active
      GROUP BY p.location_id, p.id, c.id, c.name
      ORDER BY p.display_order, p.id
    `, [demoLocation]),
  ]);

  return { categories: categoryRows.rows, products: productRows.rows };
}

function toProduct({ id, name, category, categoryName, priceCents }: RankedProduct): Product {
  return { id, name, category, categoryName, priceCents };
}

export async function readRegisterCatalog() {
  const catalog = await readDemoCatalog();
  return {
    mostOrdered: catalog.products
      .toSorted((left, right) => right.orders - left.orders)
      .slice(0, 4)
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
  const catalog = await readDemoCatalog();
  const category = result.success ? catalog.categories.find(({ id }) => id === result.data) : undefined;
  return {
    category: category ?? null,
    products: catalog.products
      .filter((product) => !category || product.category === category.id)
      .map(toProduct),
  };
}
