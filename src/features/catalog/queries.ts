import { query } from "@solidjs/router";
import { readProducts, readRegisterCatalog } from "../../server/catalog";

export const getRegisterCatalog = query(async () => {
  "use server";
  return readRegisterCatalog();
}, "register-catalog");

export const getProducts = query(async (categoryInput: string | string[] | undefined) => {
  "use server";
  return readProducts(categoryInput);
}, "products");
