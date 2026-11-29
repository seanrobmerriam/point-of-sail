import { Collapsible } from "@ark-ui/solid/collapsible";
import { Title } from "@solidjs/meta";
import { A, createAsync, useSearchParams, useSubmission } from "@solidjs/router";
import { ErrorBoundary, Show, Suspense } from "solid-js";
import { getOperatorStatus } from "../features/auth/queries";
import { updateLocationName } from "../features/settings/actions";

export const route = {
  preload: () => getOperatorStatus(),
};

export default function Settings() {
  const operator = createAsync(() => getOperatorStatus(), { deferStream: true });
  const [params] = useSearchParams();
  const locationSubmission = useSubmission(updateLocationName);

  return (
    <main class="workspace-main" id="main-content">
      <Title>Settings | Point of Sail</Title>
      <header class="page-header">
        <h1>Settings</h1>
        <p>Stripe payments are pending setup.</p>
      </header>
      <section class="catalog-section" aria-labelledby="operator-session">
        <h2 id="operator-session">Operator access</h2>
        <ErrorBoundary fallback={<p role="alert">Unable to load operator status.</p>}>
          <Suspense fallback={<p role="status">Loading operator status…</p>}>
            <Show when={operator()} keyed fallback={
              <form class="operator-form" method="post" action="/api/operator-session">
                <input type="hidden" name="intent" value="sign-in" />
                <label for="operator-key">Operator access key</label>
                <input id="operator-key" name="key" type="password" autocomplete="off" required maxlength={64} />
                <Show when={params.operator === "invalid"}>
                  <p role="alert">This access key could not be used.</p>
                </Show>
                <button class="form-button" type="submit">Sign in</button>
              </form>
            }>
              {(session) => (
                <form class="operator-form" method="post" action="/api/operator-session">
                  <input type="hidden" name="intent" value="sign-out" />
                  <p>Signed in to {session.locationName}</p>
                  <Show when={session.canManage}><A href="/manage-products">Manage products</A></Show>
                  <button class="form-button" type="submit">Sign out</button>
                </form>
              )}
            </Show>
          </Suspense>
        </ErrorBoundary>
      </section>
      <ErrorBoundary fallback={null}>
        <Suspense>
          <Show when={operator()?.canManage}>
            <section class="catalog-section" aria-labelledby="register-settings">
              <h2 id="register-settings">Register settings</h2>
              <form class="operator-form" method="post" action={updateLocationName}>
                <label for="location-name">Location name</label>
                <input id="location-name" type="text" name="name" required maxlength={100} value={operator()?.locationName ?? ""} />
                <Show when={locationSubmission.result?.error} fallback={
                  <Show when={params.locationSaved === "1"}><p role="status">Location name saved.</p></Show>
                }>
                  {(error) => <p role="alert">{error()}</p>}
                </Show>
                <button class="form-button" type="submit" disabled={locationSubmission.pending}>
                  {locationSubmission.pending ? "Saving…" : "Save location name"}
                </button>
              </form>
            </section>
          </Show>
        </Suspense>
      </ErrorBoundary>
      <section class="catalog-section">
        <Collapsible.Root>
          <Collapsible.Trigger>Payment setup</Collapsible.Trigger>
          <Collapsible.Content>
            <p>The checkout integration will enable in-person payments through Stripe.</p>
          </Collapsible.Content>
        </Collapsible.Root>
      </section>
    </main>
  );
}
