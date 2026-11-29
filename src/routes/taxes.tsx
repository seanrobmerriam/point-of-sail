import { Title } from "@solidjs/meta";
import { A, createAsync, useSubmission } from "@solidjs/router";
import { ErrorBoundary, Show, Suspense } from "solid-js";
import { getTaxSettings, updateTaxSettings } from "../features/taxes/data";

export const route = { preload: () => getTaxSettings() };

export default function Taxes() {
  const settings = createAsync(() => getTaxSettings(), { deferStream: true });
  const submission = useSubmission(updateTaxSettings);

  return (
    <main class="workspace-main" id="main-content">
      <Title>Taxes | Point of Sail</Title>
      <header class="page-header">
        <h1>Taxes</h1>
      </header>
      <ErrorBoundary fallback={<p role="alert">Unable to load tax settings.</p>}>
        <Suspense fallback={<p role="status">Loading tax settings…</p>}>
          <Show when={settings()} fallback={<p>Sign in under <A href="/settings">Settings</A> to view your location’s tax rate.</p>}>
            {(config) => {
              const rate = () => {
                const basisPoints = config().rateBasisPoints;
                return basisPoints === null ? null : basisPoints / 100;
              };
              return (
                <section aria-labelledby="tax-location">
                  <h2 id="tax-location">{config().locationName}</h2>
                  <p>Current rate: {rate() === null ? "Not configured" : `${rate()}%`}</p>
                  <Show when={config().canEdit}>
                    <form class="operator-form catalog-section" method="post" action={updateTaxSettings}>
                      <label for="tax-rate">Tax rate (%)</label>
                      <input id="tax-rate" name="rate" type="number" min="0" max="100" step="0.01" required
                        value={rate() ?? ""} />
                      <Show when={submission.result?.error}>
                        {(error) => <p role="alert">{error()}</p>}
                      </Show>
                      <button class="form-button" type="submit" disabled={submission.pending}>
                        {submission.pending ? "Saving…" : "Save tax rate"}
                      </button>
                    </form>
                  </Show>
                </section>
              );
            }}
          </Show>
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
