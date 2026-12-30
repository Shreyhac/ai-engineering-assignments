export const isId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
export const isText = (value, max) => typeof value === "string" && value.trim() !== "" && value.length <= max;
