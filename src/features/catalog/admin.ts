import { action, query, redirect } from "@solidjs/router";
import { readProductAdmin, saveProduct } from "../../server/product-admin";
import { getProducts, getRegisterCatalog } from "./queries";

export const getProductAdmin = query(async (product: string | string[] | undefined) => {
  "use server";
  try {
    return await readProductAdmin(product);
  } catch {
    throw new Error("Product management is temporarily unavailable.");
  }
}, "product-admin");

export const updateProduct = action(async (form: FormData | URLSearchParams) => {
  "use server";
  try {
    const result = await saveProduct(form);
    if (result.id) {
      return redirect(`/manage-products?product=${result.id}&saved=1`, {
        revalidate: [getProductAdmin.key, getProducts.key, getRegisterCatalog.key],
      });
    }
    return { error: result.error };
  } catch {
    return { error: "Unable to save the product." };
  }
}, "update-product");
