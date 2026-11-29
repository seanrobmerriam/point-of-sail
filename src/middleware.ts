import { randomUUID } from "node:crypto";
import { createMiddleware } from "@solidjs/start/middleware";

export default createMiddleware([
  (event, next) => {
    event.res.headers.set("x-request-id", randomUUID());
    event.res.headers.set("cache-control", "private, no-store");
    return next();
  },
]);
