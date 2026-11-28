import { Title } from "@solidjs/meta";
import { A } from "@solidjs/router";
import { HttpStatusCode } from "@solidjs/start";

export default function NotFound() {
  return (
    <main class="workspace-main" id="main-content">
      <Title>Page not found | Point of Sail</Title>
      <HttpStatusCode code={404} />
      <h1>Page not found</h1>
      <A href="/">Back to Point of Sail</A>
    </main>
  );
}
