export function validatePrice(value) {
  const price = Number(value);
  if (value === "" || value === null || value === undefined || !Number.isFinite(price)) {
    return { valid: false, message: "Price must be a valid number." };
  }
  if (price < 0) return { valid: false, message: "Price cannot be negative." };
  if (price > 100000000) return { valid: false, message: "Price is outside the allowed range." };
  return { valid: true, price };
}

export function validateCommodity(input) {
  const name = String(input?.name ?? "").trim();
  const unit = String(input?.unit ?? "quintal").trim();
  const category = String(input?.category ?? "Other").trim();
  const market = String(input?.market ?? "Main Market").trim();
  const checked = validatePrice(input?.price);
  if (!name) return { valid: false, message: "Commodity name is required." };
  if (name.length > 80) return { valid: false, message: "Commodity name must be 80 characters or fewer." };
  if (!checked.valid) return checked;
  if (!unit || unit.length > 30) return { valid: false, message: "Enter a valid unit." };
  return { valid: true, data: { name, unit, category, market, price: checked.price } };
}
