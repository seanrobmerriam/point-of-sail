import { Title } from "@solidjs/meta";
import { A, createAsync, useLocation, useSubmission, type RouteDefinition } from "@solidjs/router";
import { ErrorBoundary, For, Show, Suspense } from "solid-js";
import { getProductAdmin, updateProduct } from "../features/catalog/admin";

export const route = {
  preload: ({ location }) => getProductAdmin(location.query.product),
} satisfies RouteDefinition;

export default function ManageProducts() {
  const location = useLocation();
  const admin = createAsync(() => getProductAdmin(location.query.product), { deferStream: true });
  const submission = useSubmission(updateProduct);

  return (
    <main class="workspace-main" id="main-content">
      <Title>Manage products | Point of Sail</Title>
      <header class="page-header">
        <h1>Manage products</h1>
        <A href="/products">Back to Products</A>
      </header>
      <ErrorBoundary fallback={<p role="alert">Unable to load product management.</p>}>
        <Suspense fallback={<p role="status">Loading products…</p>}>
          <Show when={admin()} keyed fallback={<p>A manager session is required. <A href="/settings">Operator access</A></p>}>
            {(data) => (
              <div class="product-admin">
                <section aria-labelledby="edit-product">
                  <h2 id="edit-product">{data.selected ? "Edit product" : "Add product"}</h2>
                  <p>{data.locationName}</p>
                  <Show when={data.categories.length} fallback={<p>Add a category to this location before creating products.</p>}>
                    <form class="operator-form catalog-section" method="post" action={updateProduct}>
                      <input type="hidden" name="id" value={data.selected?.id ?? ""} />
                      <label for="product-name">Name</label>
                      <input id="product-name" name="name" required maxlength={100} value={data.selected?.name ?? ""} />
                      <label for="product-category">Category</label>
                      <select id="product-category" name="category" required>
                        <For each={data.categories}>
                          {(category) => <option value={category.id} selected={data.selected?.category === category.id}>{category.name}</option>}
                        </For>
                      </select>
                      <label for="product-price">Price (USD)</label>
                      <input id="product-price" name="price" type="number" min="0" max="99999.99" step="0.01" required
                        value={data.selected ? (data.selected.priceCents / 100).toFixed(2) : ""} />
                      <label for="product-availability">Availability</label>
                      <select id="product-availability" name="active">
                        <option value="1" selected={data.selected?.active !== 0}>Active</option>
                        <option value="0" selected={data.selected?.active === 0}>Inactive</option>
                      </select>
                      <Show when={submission.result?.error} fallback={
                        <Show when={location.query.saved === "1"}><p role="status">Product saved.</p></Show>
                      }>
                        {(error) => <p role="alert">{error()}</p>}
                      </Show>
                      <button class="form-button" type="submit" disabled={submission.pending}>
                        {submission.pending ? "Saving…" : "Save product"}
                      </button>
                    </form>
                  </Show>
                </section>
                <section aria-labelledby="location-products">
                  <h2 id="location-products">Location products</h2>
                  <A href="/manage-products">Add a product</A>
                  <ul class="product-admin-list">
                    <For each={data.products}>
                      {(product) => (
                        <li>
                          <A href={`/manage-products?product=${product.id}`} aria-current={data.selected?.id === product.id ? "true" : undefined}>
                            {product.name}
                          </A>
                          <Show when={!product.active}> (inactive)</Show>
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
              </div>
            )}
          </Show>
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
