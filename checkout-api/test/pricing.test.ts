import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotal } from "../src/pricing.ts";

test("adds up price times quantity for every item", () => {
  const items = [
    { productId: "keyboard", quantity: 1 },
    { productId: "mouse", quantity: 2 }
  ];

  assert.equal(calculateTotal(items), 10000);
});

test("rejects an unknown product", () => {
  const items = [{ productId: "unknown", quantity: 1 }];

  assert.throws(() => calculateTotal(items), /Unknown product/);
});

test("rejects an invalid quantity", () => {
  for (const quantity of [0, -1, 1.5]) {
    const items = [{ productId: "mouse", quantity }];

    assert.throws(() => calculateTotal(items), /Invalid quantity/);
  }
});
