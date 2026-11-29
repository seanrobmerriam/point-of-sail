import { action, redirect } from "@solidjs/router";
import { saveLocationName } from "../../server/register-settings";
import { getOperatorStatus } from "../auth/queries";
import { getProductAdmin } from "../catalog/admin";
import { getTaxSettings } from "../taxes/data";

export const updateLocationName = action(async (form: FormData | URLSearchParams) => {
  "use server";
  try {
    const result = await saveLocationName(form);
    if (result.error) return result;
  } catch {
    return { error: "Unable to save the location name." };
  }

  return redirect("/settings?locationSaved=1", {
    revalidate: [getOperatorStatus.key, getProductAdmin.key, getTaxSettings.key],
  });
}, "update-location-name");
