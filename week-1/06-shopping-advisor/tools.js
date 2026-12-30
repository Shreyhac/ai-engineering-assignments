import { tool } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import { calculateTotal, categories, checkStock, filterProducts, searchProduct } from "./catalogue.js";

const name = z.string().trim().min(1).max(100);
const price = z.number().nonnegative().max(100_000_000);

// Returns the result as text for the model and logs the call, so the terminal shows which tools really ran.
function report(toolName, input, result) {
  const products = (result.products ?? result.lines)?.map((product) => product.name).join(", ");
  const total = result.total === undefined ? "" : ` = INR ${result.total}`;
  console.log(`[tool] ${toolName}(${JSON.stringify(input)}) -> ${products ? products + total : "nothing found"}`);
  return JSON.stringify(result);
}

export const searchProductTool = tool((input) => report("search_product", input, searchProduct(input.productName)), {
  name: "search_product",
  description: "Finds one product of OUR store by its name. Returns our price, stock, category and RAM.",
  schema: z.object({ productName: name.describe("The product name, for example MacBook Air") }),
});

export const filterProductsTool = tool((input) => report("filter_products", input, filterProducts(input)), {
  name: "filter_products",
  description: "Lists the products of OUR store in one category, optionally with a highest price and a minimum RAM. Sold-out products are included and marked.",
  schema: z.object({
    category: name.describe(`One of: ${categories.join(", ")}`),
    maxPrice: price.optional().describe("Highest price in INR. A product with exactly this price is included"),
    minRamGB: z.number().int().positive().max(1024).optional().describe("Minimum RAM in GB, for example 16. Only for laptops"),
  }),
});

export const checkStockTool = tool((input) => report("check_stock", input, checkStock(input.productName)), {
  name: "check_stock",
  description: "Says whether a product of OUR store can be bought now, and how many are left.",
  schema: z.object({ productName: name.describe("The product name, for example Dell Inspiron") }),
});

export const calculateTotalTool = tool((input) => report("calculate_total", input, calculateTotal(input)), {
  name: "calculate_total",
  description: "Calculates the combined price of several products of OUR store and compares it with a budget. Use it for every bundle.",
  schema: z.object({
    items: z
      .array(z.object({ productName: name, quantity: z.number().int().min(1).max(100).default(1) }))
      .min(1)
      .max(20),
    budget: price.optional().describe("The budget in INR, if the user named one"),
  }),
});

// Tavily searches the web. It knows nothing about our prices or our stock.
if (!process.env.TAVILY_API_KEY) {
  throw new Error("Missing TAVILY_API_KEY. Copy .env.example to .env and add your keys.");
}
export const webSearchTool = new TavilySearch({
  tavilyApiKey: process.env.TAVILY_API_KEY,
  maxResults: 5,
  topic: "general",
  searchDepth: "basic",
});
webSearchTool.description =
  "Searches the web for prices and specifications in OTHER shops. Use it only when the user asks for online prices, the market or a comparison with other shops.";

export const tools = [searchProductTool, filterProductsTool, checkStockTool, calculateTotalTool, webSearchTool];
