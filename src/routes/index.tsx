import { A, createAsync } from "@solidjs/router";
import { ErrorBoundary, For, Show, Suspense } from "solid-js";
import { OrderPanel } from "../components/order";
import { ProductGrid } from "../components/product-grid";
import { getRegisterCatalog } from "../features/catalog/queries";

export const route = {
  preload: () => getRegisterCatalog(),
};

export default function Home() {
  const catalog = createAsync(() => getRegisterCatalog(), { deferStream: true });

  return (
    <main class="workspace-main register-layout" id="main-content">
      <div class="register-catalog">
        <header class="page-header">
          <div>
            <h1>Register</h1>
            <ErrorBoundary fallback={null}>
              <Suspense>
                <Show when={catalog()?.isDemo}><p>Sample catalog</p></Show>
              </Suspense>
            </ErrorBoundary>
          </div>
        </header>

        <ErrorBoundary fallback={<p role="alert">Unable to load the register catalog.</p>}>
          <Suspense fallback={<p role="status">Loading catalog…</p>}>
            <Show when={catalog()} keyed>
              {(data) => (
                <>
                  <section class="catalog-section" aria-labelledby="most-ordered">
                    <h2 id="most-ordered">Most Ordered</h2>
                    <ProductGrid products={data.mostOrdered} />
                  </section>

                  <section class="catalog-section" aria-labelledby="product-categories">
                    <h2 id="product-categories">Product Categories</h2>
                    <ul class="tile-grid">
                      <For each={data.categories}>
                        {(category) => (
                          <li>
                            <A class="tile category-tile" href={`/products?category=${category.id}`} data-category={category.id}>
                              <strong>{category.name}</strong>
                              <span class="tile-caption">{category.count} items</span>
                              <span class="category-arrow" aria-hidden="true">→</span>
                            </A>
                          </li>
                        )}
                      </For>
                    </ul>
                  </section>
                </>
              )}
            </Show>
          </Suspense>
        </ErrorBoundary>
      </div>
      <OrderPanel />
    </main>
  );
}
