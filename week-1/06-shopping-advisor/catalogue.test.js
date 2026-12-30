// Tests the business rules without any AI: npm run unit
import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotal, checkStock, filterProducts, searchProduct } from "./catalogue.js";
import { removeUnknownLinks } from "./web-results.js";

process.env.TAVILY_API_KEY ||= "not-used-in-these-tests";
const { calculateTotalTool, filterProductsTool } = await import("./tools.js");

const names = (result) => result.products.map((product) => product.name);

test("finds a product by its full name or a part of it", () => {
  assert.equal(searchProduct("  macbook  air ").products[0].price, 90000);
  assert.deepEqual(names(searchProduct("vivobook")), ["ASUS Vivobook"]);
  assert.equal(searchProduct("ThinkPad").found, false);
});

test("knows that a sold-out product is not available", () => {
  assert.equal(checkStock("Dell Inspiron").products[0].available, false);
  assert.equal(checkStock("Logitech Mouse").products[0].available, true);
});

test("the highest price is included, and sold-out products are marked", () => {
  const result = filterProducts({ category: "Laptops", maxPrice: 60000 });
  assert.deepEqual(names(result), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(result.products[2].available, false);
});

test("compares RAM as a number", () => {
  assert.deepEqual(names(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 })), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).found, false);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).found, false); // accessories have no RAM
  assert.equal(filterProducts({ category: "phones" }).found, false);
});

test("adds up a bundle and compares it with the budget", () => {
  const items = [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 2 }];
  assert.equal(calculateTotal({ items }).total, 58000);
  assert.equal(calculateTotal({ items, budget: 58000 }).withinBudget, true);
  assert.equal(calculateTotal({ items, budget: 57000 }).overBudgetBy, 1000);
  assert.equal(calculateTotal({ items: [{ productName: "Dell Inspiron", quantity: 1 }] }).allInStock, false);
  assert.equal(calculateTotal({ items: [...items, { productName: "Printer", quantity: 1 }] }).found, false);
});

test("the tools refuse wrong inputs", async () => {
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", minRamGB: "a lot" }));
  await assert.rejects(calculateTotalTool.invoke({ items: [] }));
  await assert.rejects(calculateTotalTool.invoke({ items: [{ productName: "Logitech Mouse", quantity: 1.5 }] }));
});

test("removes a link that the search did not return", () => {
  const text = removeUnknownLinks("Real: https://shop.example/a. Made up: https://fake.example/b", ["https://shop.example/a"]);
  assert.match(text, /shop\.example\/a/);
  assert.doesNotMatch(text, /fake\.example/);
});
