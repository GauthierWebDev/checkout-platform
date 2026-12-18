import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.ts";

const app = createApp();
let baseUrl: string;

before(async () => {
  await new Promise<void>((resolve) => app.listen(0, resolve));
  baseUrl = `http://localhost:${(app.address() as AddressInfo).port}`;
});

after(() => app.close());

test("reports that it is healthy", async () => {
  const response = await fetch(`${baseUrl}/healthz`);

  assert.equal(response.status, 200);
});

test("answers 404 to an unknown route", async () => {
  const response = await fetch(`${baseUrl}/unknown`);

  assert.equal(response.status, 404);
});

test("lists the products", async () => {
  const response = await fetch(`${baseUrl}/api/products`);
  const products = await response.json();

  assert.equal(products.length, 3);
});

function postQuote(items: unknown) {
  return fetch(`${baseUrl}/api/quote`, {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

test("returns the total of a cart", async () => {
  const response = await postQuote([{ productId: "headphones", quantity: 1 }]);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { total: 10000 });
});

test("answers 400 to an invalid cart", async () => {
  const response = await postQuote([{ productId: "unknown", quantity: 1 }]);

  assert.equal(response.status, 400);
});
