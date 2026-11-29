import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";

const server = spawn(process.execPath, [".output/server/index.mjs"], {
  env: { ...process.env, HOST: "127.0.0.1", PORT: "0" },
  stdio: ["ignore", "pipe", "inherit"],
});
const output = createInterface({ input: server.stdout });

try {
  const [line] = await once(output, "line", { signal: AbortSignal.timeout(5000) });
  const base = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base, "The production server should report a listening URL");

  for (const [path, status, heading, productCount] of [
    ["/", 200, "Register", 8],
    ["/products", 200, "Products", 24],
    ["/products?category=bakery", 200, "Bakery", 6],
    ["/products?category=unknown", 200, "Products", 24],
    ["/products?category=bakery&category=coffee", 200, "Products", 24],
    ["/manage-products", 200, "Manage products", 0],
    ["/sales", 200, "Sales", 0],
    ["/taxes", 200, "Taxes", 0],
    ["/settings", 200, "Settings", 0],
    ["/missing", 404, "Page not found", 0],
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, status, path);
    assert.match(response.headers.get("cache-control") ?? "", /private, no-store/, path);
    assert.match(response.headers.get("x-request-id") ?? "", /^[a-f0-9-]{36}$/, path);
    const html = await response.text();
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.match(markup, new RegExp(`<h1[^>]*>${heading}</h1>`), path);
    assert.equal([...markup.matchAll(/aria-label="Add [^"]+ to order"/g)].length, productCount, path);

    if (productCount > 0) {
      assert.match(markup, /<h2 id="order-title">Current order<\/h2>/);
      assert.match(markup, /No items yet\./);
    }

    if (path === "/manage-products") {
      assert.match(markup, /A manager session is required/);
      assert.doesNotMatch(markup, /Save product/);
    }

    if (path === "/settings") {
      assert.match(markup, /action="\/api\/operator-session"/);
      assert.match(markup, /Operator access key/);
    }

    if (path === "/") {
      assert.deepEqual([...markup.matchAll(/aria-label="Add ([^"]+) to order"/g)].map((match) => match[1]), [
        "Drip Coffee", "Cappuccino", "Iced Latte", "Chai Latte", "Butter Croissant",
        "Cinnamon Roll", "Avocado Toast", "Breakfast Sandwich",
      ]);
      for (const section of ["Most Ordered", "Product Categories"]) {
        assert.match(markup, new RegExp(`<h2[^>]*>${section}</h2>`));
      }
    }
  }
  console.log("Production SSR smoke checks passed.");
} finally {
  output.close();
  if (server.exitCode === null && server.signalCode === null) {
    server.kill();
    await once(server, "exit");
  }
}
