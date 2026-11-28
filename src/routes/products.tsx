import { Title } from "@solidjs/meta";
import { A, createAsync, useLocation, type RouteDefinition } from "@solidjs/router";
import { ErrorBoundary, Show, Suspense } from "solid-js";
import { ViewOrder } from "../components/order";
import { ProductGrid } from "../components/product-grid";
import { getProducts } from "../features/catalog/queries";

export const route = {
  preload: ({ location }) => getProducts(location.query.category),
} satisfies RouteDefinition;

export default function Products() {
  const location = useLocation();
  const catalog = createAsync(() => getProducts(location.query.category), { deferStream: true });

  return (
    <main class="workspace-main" id="main-content">
      <Title>Products | Point of Sail</Title>
      <ErrorBoundary fallback={<p role="alert">Unable to load products.</p>}>
        <Suspense fallback={<p role="status">Loading products…</p>}>
          <header class="page-header order-page-header">
            <div>
              <h1>{catalog()?.category?.name ?? "Products"}</h1>
              <p>Sample catalog</p>
            </div>
            <ViewOrder />
          </header>
          <Show when={catalog()?.category}>
            <A class="catalog-back" href="/products">All products</A>
          </Show>
          <Show when={catalog()} keyed>
            {(data) => <ProductGrid products={data.products} />}
          </Show>
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
