import test from "node:test";
import assert from "node:assert/strict";
import { validatePrice, validateCommodity } from "../src/validation.js";

test("accepts a valid positive price", () => assert.deepEqual(validatePrice("2500"), { valid: true, price: 2500 }));
test("accepts zero price", () => assert.equal(validatePrice(0).valid, true));
test("rejects negative price", () => assert.equal(validatePrice(-1).valid, false));
test("rejects non-numeric price", () => assert.equal(validatePrice("abc").valid, false));
test("rejects empty commodity name", () => assert.equal(validateCommodity({name:"", price:100}).valid, false));
test("normalizes valid commodity input", () => {
  const result = validateCommodity({name:" Onion ", price:"2500"});
  assert.equal(result.valid, true);
  assert.equal(result.data.name, "Onion");
  assert.equal(result.data.price, 2500);
});
