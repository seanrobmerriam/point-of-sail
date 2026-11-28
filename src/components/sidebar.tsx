import { NavigationMenu } from "@ark-ui/solid/navigation-menu";
import { useLocation } from "@solidjs/router";
import { For } from "solid-js";

const entries = [
  { label: "Main", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Sales", href: "/sales" },
  { label: "Taxes", href: "/taxes" },
  { label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside class="sidebar">
      <div class="brand"><span class="sail" aria-hidden="true" />Point of Sail</div>
      <NavigationMenu.Root orientation="vertical" aria-label="Point of Sail">
        <NavigationMenu.List class="nav-list">
          <For each={entries}>
            {(entry) => (
              <NavigationMenu.Item value={entry.label}>
                <NavigationMenu.Link
                  href={entry.href}
                  current={location.pathname === entry.href}
                >
                  {entry.label}
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            )}
          </For>
        </NavigationMenu.List>
      </NavigationMenu.Root>
    </aside>
  );
}
