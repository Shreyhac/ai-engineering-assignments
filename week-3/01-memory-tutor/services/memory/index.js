import * as array from "./array.js";
import * as map from "./map.js";
import * as stateless from "./stateless.js";

// All three stages have the same functions, so the rest of the app does not change between them.
export const stages = { stateless, array, map };

const stage = process.env.MEMORY || "map";
if (!Object.hasOwn(stages, stage)) throw new Error(`MEMORY must be one of: ${Object.keys(stages).join(", ")}`);

export const memory = stages[stage];
export const stageName = stage;
