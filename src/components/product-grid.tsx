import { Drawer } from "@ark-ui/solid/drawer";
import { For } from "solid-js";
import type { Product } from "../features/catalog/types";
import { formatPrice, useOrder } from "./order";

export function ProductGrid(props: { products: readonly Product[] }) {
  const order = useOrder();

  return (
    <ul class="tile-grid">
      <For each={props.products}>
        {(product) => (
          <li>
            <Drawer.Trigger
              class="tile product-tile"
              data-category={product.category}
              value={product.id}
              aria-label={`Add ${product.name} to order`}
              onClick={() => order.addProduct(product)}
            >
              <span class="tile-caption">
                {product.categoryName}
              </span>
              <strong>{product.name}</strong>
              <span class="product-price">{formatPrice(product.priceCents)}</span>
              <span class="product-add" aria-hidden="true">+</span>
            </Drawer.Trigger>
          </li>
        )}
      </For>
    </ul>
  );
}
