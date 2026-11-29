import { createContext, createMemo, createSignal, For, Show, useContext, type ParentProps } from "solid-js";
import type { Product } from "../features/catalog/types";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatPrice = (cents: number) => dollars.format(cents / 100);

type OrderLine = { product: Product; quantity: number };

const OrderContext = createContext<{
  addProduct: (product: Product) => void;
  lines: () => readonly OrderLine[];
  itemCount: () => number;
  subtotal: () => number;
}>();

export function useOrder() {
  const order = useContext(OrderContext);
  if (!order) throw new Error("OrderProvider is required.");
  return order;
}

export function OrderProvider(props: ParentProps) {
  const [lines, setLines] = createSignal<OrderLine[]>([]);
  const itemCount = createMemo(() => lines().reduce((count, line) => count + line.quantity, 0));
  const subtotal = createMemo(() =>
    lines().reduce((sum, { product, quantity }) => sum + product.priceCents * quantity, 0),
  );

  function addProduct(product: Product) {
    setLines((current) => {
      if (!current.some((line) => line.product.id === product.id)) {
        return [...current, { product, quantity: 1 }];
      }
      return current.map((line) =>
        line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
      );
    });
  }

  return (
    <OrderContext.Provider value={{ addProduct, lines, itemCount, subtotal }}>
      {props.children}
    </OrderContext.Provider>
  );
}

export function OrderPanel() {
  const order = useOrder();
  const taxCents = 0; // Tax rates have not been configured.

  return (
    <section class="order-panel" aria-labelledby="order-title">
      <header class="order-header">
        <h2 id="order-title">Current order</h2>
        <span role="status">
          {order.itemCount()} {order.itemCount() === 1 ? "item" : "items"}
        </span>
      </header>
      <div class="order-body">
        <Show when={order.lines().length} fallback={<p>No items yet.</p>}>
          <ul class="order-lines" aria-label="Order items">
            <For each={order.lines()}>
              {({ product, quantity }) => (
                <li>
                  <div>
                    <strong>{product.name}</strong>
                    <p>{quantity} × {formatPrice(product.priceCents)}</p>
                  </div>
                  <span>{formatPrice(product.priceCents * quantity)}</span>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
      <dl class="order-totals">
        <div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal())}</dd></div>
        <div><dt>Taxes <small>Rate not configured</small></dt><dd>{formatPrice(taxCents)}</dd></div>
        <div class="order-total"><dt>Total</dt><dd>{formatPrice(order.subtotal() + taxCents)}</dd></div>
      </dl>
    </section>
  );
}
