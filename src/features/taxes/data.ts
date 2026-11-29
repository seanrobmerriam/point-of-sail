import { action, query, reload } from "@solidjs/router";
import { readTaxSettings, saveTaxSettings } from "../../server/taxes";

export const getTaxSettings = query(async () => {
  "use server";
  try {
    return await readTaxSettings();
  } catch {
    throw new Error("Tax settings are temporarily unavailable.");
  }
}, "tax-settings");

export const updateTaxSettings = action(async (form: FormData | URLSearchParams) => {
  "use server";
  try {
    const result = await saveTaxSettings(form);
    if (result.error) return result;
  } catch {
    return { error: "Unable to save the tax rate." };
  }
  return reload({ revalidate: getTaxSettings.key });
}, "update-tax-settings");
