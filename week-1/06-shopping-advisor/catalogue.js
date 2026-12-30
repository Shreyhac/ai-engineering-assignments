// The business rules are normal JavaScript. They do not depend on the model.
import { products } from "./data.js";

const clean = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
const ramInGB = (product) => Number.parseInt(product.ram ?? "", 10); // "16GB" -> 16, no RAM -> NaN
const withAvailability = (product) => ({ ...product, available: product.stock > 0 });

const productNames = products.map((product) => product.name);
export const categories = [...new Set(products.map((product) => product.category))];

// Finds "MacBook Air" from "macbook" too. More than one product can match.
function findByName(productName) {
  const wanted = clean(productName);
  const exact = products.filter((product) => clean(product.name) === wanted);
  return exact.length > 0 ? exact : products.filter((product) => clean(product.name).includes(wanted));
}

const notFound = (productName) => ({ found: false, productName, message: "Our store does not sell this product.", productNames });

export function searchProduct(productName) {
  const matches = findByName(productName);
  if (matches.length === 0) return notFound(productName);
  return { found: true, currency: "INR", products: matches.map(withAvailability) };
}

export function checkStock(productName) {
  const matches = findByName(productName);
  if (matches.length === 0) return notFound(productName);
  return { found: true, products: matches.map(({ name, stock }) => ({ name, stock, available: stock > 0 })) };
}

// maxPrice is inclusive. Products without RAM (accessories) never match a RAM requirement, because NaN >= 8 is false.
// Sold-out products stay in the result, marked with available: false.
export function filterProducts({ category, maxPrice = Infinity, minRamGB }) {
  const wanted = categories.find((item) => item === clean(category) || `${item}s` === clean(category));
  if (!wanted) return { found: false, category, message: "Our store does not have this category.", categories };

  const matches = products.filter(
    (product) =>
      product.category === wanted && product.price <= maxPrice && (minRamGB === undefined || ramInGB(product) >= minRamGB)
  );
  return { found: matches.length > 0, currency: "INR", products: matches.map(withAvailability) };
}

// Bonus: the price of several products together. One unknown name stops the calculation, so a total is never half right.
export function calculateTotal({ items, budget }) {
  const lines = [];
  for (const { productName, quantity } of items) {
    const matches = findByName(productName);
    if (matches.length === 0) return notFound(productName);
    if (matches.length > 1) {
      return { found: false, productName, message: "More than one product matches.", productNames: matches.map((m) => m.name) };
    }
    const { name, price, stock } = matches[0];
    lines.push({ name, quantity, price, lineTotal: price * quantity, enoughStock: stock >= quantity });
  }

  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const result = { found: true, currency: "INR", lines, total, allInStock: lines.every((line) => line.enoughStock) };
  if (budget === undefined) return result;
  return { ...result, budget, withinBudget: total <= budget, remaining: Math.max(budget - total, 0), overBudgetBy: Math.max(total - budget, 0) };
}
