import { MetaProvider, Title } from "@solidjs/meta";
import { Router } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { Suspense } from "solid-js";
import { OrderProvider } from "./components/order";
import { Sidebar } from "./components/sidebar";
import "./app.css";

export default function App() {
  return (
    <Router
      root={(props) => (
        <MetaProvider>
          <Title>Point of Sail</Title>
          <a class="skip-link" href="#main-content">Skip to content</a>
          <OrderProvider>
            <div class="workspace">
              <Sidebar />
              <Suspense>{props.children}</Suspense>
            </div>
          </OrderProvider>
        </MetaProvider>
      )}
    >
      <FileRoutes />
    </Router>
  );
}
