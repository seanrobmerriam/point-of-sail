import type { APIEvent } from "@solidjs/start/server";
import { signInOperator, signOutOperator } from "../../server/operator-session";

export async function POST({ request }: APIEvent) {
  const url = new URL(request.url);
  if (request.headers.get("origin") !== url.origin) {
    return new Response("Forbidden", { status: 403 });
  }
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    return new Response("HTTPS required", { status: 403 });
  }
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return new Response("Unsupported form encoding", { status: 415 });
  }

  const reader = request.body?.getReader();
  if (!reader) return new Response("Missing form", { status: 400 });

  let form = "";
  const decoder = new TextDecoder();
  let bytes = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > 1024) {
      await reader.cancel();
      return new Response("Form too large", { status: 413 });
    }
    form += decoder.decode(chunk.value, { stream: true });
  }
  const fields = new URLSearchParams(form + decoder.decode());

  try {
    if (fields.get("intent") === "sign-out") {
      await signOutOperator(request);
      return new Response(null, { status: 303, headers: { Location: "/settings" } });
    }
    if (fields.get("intent") !== "sign-in") return new Response("Invalid action", { status: 400 });

    const signedIn = await signInOperator(request, fields.get("key"));
    return new Response(null, {
      status: 303,
      headers: { Location: signedIn ? "/" : "/settings?operator=invalid" },
    });
  } catch {
    return new Response("Operator session temporarily unavailable", { status: 503 });
  }
}
