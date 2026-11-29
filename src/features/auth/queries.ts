import { query } from "@solidjs/router";
import { getOperatorSession } from "../../server/operator-session";

export const getOperatorStatus = query(async () => {
  "use server";
  try {
    const operator = await getOperatorSession();
    return operator ? { locationName: operator.locationName, canManage: operator.role === "manager" } : null;
  } catch {
    throw new Error("Operator session temporarily unavailable.");
  }
}, "operator-status");
