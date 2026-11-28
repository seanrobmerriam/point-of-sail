import { Collapsible } from "@ark-ui/solid/collapsible";
import { Title } from "@solidjs/meta";

export default function Settings() {
  return (
    <main class="workspace-main" id="main-content">
      <Title>Settings | Point of Sail</Title>
      <header class="page-header">
        <h1>Settings</h1>
        <p>Stripe payments are pending setup.</p>
      </header>
      <Collapsible.Root>
        <Collapsible.Trigger>Payment setup</Collapsible.Trigger>
        <Collapsible.Content>
          <p>The checkout integration will enable in-person payments through Stripe.</p>
        </Collapsible.Content>
      </Collapsible.Root>
    </main>
  );
}
