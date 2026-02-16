export function parseAmountToCents(amountInput) {
  const raw = String(amountInput).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw new Error("amount must be a non-negative number with up to 2 decimals");
  }

  const [whole, decimal = ""] = raw.split(".");
  const cents = Number(whole) * 100 + Number((decimal + "00").slice(0, 2));

  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error("amount is out of allowed range");
  }

  return cents;
}

export function centsToAmountString(cents) {
  return (cents / 100).toFixed(2);
}
