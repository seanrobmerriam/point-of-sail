import type { Product } from "../features/catalog/types";

// Sample catalog until products and order history are connected.
export const categories = [
  { id: "coffee", name: "Coffee" },
  { id: "tea", name: "Tea & Refreshers" },
  { id: "bakery", name: "Bakery" },
  { id: "food", name: "Food" },
] as const;

export const products: (Omit<Product, "categoryName"> & { orders: number })[] = [
  { id: "drip-coffee", name: "Drip Coffee", category: "coffee", priceCents: 350, orders: 82 },
  { id: "iced-latte", name: "Iced Latte", category: "coffee", priceCents: 525, orders: 67 },
  { id: "butter-croissant", name: "Butter Croissant", category: "bakery", priceCents: 425, orders: 54 },
  { id: "breakfast-sandwich", name: "Breakfast Sandwich", category: "food", priceCents: 850, orders: 39 },
  { id: "cold-brew", name: "Cold Brew", category: "coffee", priceCents: 475, orders: 32 },
  { id: "iced-matcha", name: "Iced Matcha", category: "tea", priceCents: 575, orders: 24 },
  { id: "blueberry-muffin", name: "Blueberry Muffin", category: "bakery", priceCents: 400, orders: 18 },
  { id: "turkey-panini", name: "Turkey Panini", category: "food", priceCents: 1095, orders: 13 },
];
