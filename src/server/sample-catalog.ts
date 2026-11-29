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
  { id: "cappuccino", name: "Cappuccino", category: "coffee", priceCents: 475, orders: 75 },
  { id: "flat-white", name: "Flat White", category: "coffee", priceCents: 500, orders: 35 },
  { id: "mocha", name: "Mocha", category: "coffee", priceCents: 550, orders: 28 },
  { id: "chai-latte", name: "Chai Latte", category: "tea", priceCents: 525, orders: 62 },
  { id: "earl-grey", name: "Earl Grey", category: "tea", priceCents: 325, orders: 11 },
  { id: "hibiscus-iced-tea", name: "Hibiscus Iced Tea", category: "tea", priceCents: 425, orders: 22 },
  { id: "lemonade", name: "Lemonade", category: "tea", priceCents: 450, orders: 26 },
  { id: "sparkling-water", name: "Sparkling Water", category: "tea", priceCents: 275, orders: 9 },
  { id: "cinnamon-roll", name: "Cinnamon Roll", category: "bakery", priceCents: 495, orders: 48 },
  { id: "almond-croissant", name: "Almond Croissant", category: "bakery", priceCents: 550, orders: 34 },
  { id: "chocolate-chip-cookie", name: "Chocolate Chip Cookie", category: "bakery", priceCents: 325, orders: 29 },
  { id: "banana-bread", name: "Banana Bread", category: "bakery", priceCents: 425, orders: 16 },
  { id: "avocado-toast", name: "Avocado Toast", category: "food", priceCents: 925, orders: 44 },
  { id: "ham-and-cheese-toastie", name: "Ham & Cheese Toastie", category: "food", priceCents: 975, orders: 31 },
  { id: "greek-yogurt-parfait", name: "Greek Yogurt Parfait", category: "food", priceCents: 675, orders: 20 },
  { id: "garden-salad", name: "Garden Salad", category: "food", priceCents: 895, orders: 12 },
];
