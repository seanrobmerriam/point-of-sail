import { Drawer } from "@ark-ui/solid/drawer";
import { createContext, createMemo, createSignal, For, Show, useContext, type ParentProps } from "solid-js";
import { Portal } from "solid-js/web";
import type { Product } from "../features/catalog/types";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatPrice = (cents: number) => dollars.format(cents / 100);

type OrderLine = { product: Product; quantity: number };

const OrderContext = createContext<{
  addProduct: (product: Product) => void;
  itemCount: () => number;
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
  const taxCents = 0; // Tax rates have not been configured.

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
    <OrderContext.Provider value={{ addProduct, itemCount }}>
      <Drawer.Root swipeDirection="end" lazyMount>
        {props.children}
        <Portal>
          <Drawer.Backdrop class="order-backdrop" />
          <Drawer.Positioner class="order-positioner">
            <Drawer.Content class="order-drawer" draggable={false}>
              <header class="order-header">
                <Drawer.Title>Current order</Drawer.Title>
                <Drawer.CloseTrigger class="order-close" aria-label="Close order">×</Drawer.CloseTrigger>
              </header>
              <div class="order-body">
                <Show when={lines().length} fallback={<p>No items yet.</p>}>
                  <ul class="order-lines" aria-label="Order items">
                    <For each={lines()}>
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
                <div><dt>Subtotal</dt><dd>{formatPrice(subtotal())}</dd></div>
                <div><dt>Taxes <small>Rate not configured</small></dt><dd>{formatPrice(taxCents)}</dd></div>
                <div class="order-total"><dt>Total</dt><dd>{formatPrice(subtotal() + taxCents)}</dd></div>
              </dl>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </OrderContext.Provider>
  );
}

export function ViewOrder() {
  const order = useOrder();
  return (
    <Drawer.Trigger class="view-order" value="view-order">
      View order ({order.itemCount()})
    </Drawer.Trigger>
  );
}
