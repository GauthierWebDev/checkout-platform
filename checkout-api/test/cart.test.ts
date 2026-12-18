import assert from "node:assert/strict";
import { test } from "node:test";
import { InvalidCartError, parseCart } from "../src/cart.ts";

test("reads the items of a cart", () => {
  const body = '{"items":[{"productId":"mouse","quantity":2}]}';

  assert.deepEqual(parseCart(body), [{ productId: "mouse", quantity: 2 }]);
});

test("rejects a malformed cart", () => {
  const malformedBodies = [
    "not json",
    "null",
    "{}",
    '{"items":[null]}',
    '{"items":[{"productId":"mouse","quantity":"2"}]}',
  ];

  for (const body of malformedBodies) {
    assert.throws(() => parseCart(body), InvalidCartError, body);
  }
});
