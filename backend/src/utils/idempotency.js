import crypto from "node:crypto";

export function stableHash(value) {
  const normalized = JSON.stringify(sortObject(value));
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

function sortObject(value) {
  if (Array.isArray(value)) {
    return value.map(sortObject);
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortObject(value[key]);
        return acc;
      }, {});
  }

  return value;
}

export function parseIdempotencyKey(headers) {
  const key = headers["idempotency-key"];
  if (!key || typeof key !== "string" || key.trim().length < 8) {
    return null;
  }

  return key.trim();
}
