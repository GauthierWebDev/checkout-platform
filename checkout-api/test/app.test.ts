import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import packageJson from "../package.json" with { type: "json" };
import { createApp } from "../src/app.ts";

const app = createApp({
  environment: "staging",
  paymentMode: "sandbox",
  paymentApiKey: "fake-key",
});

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

test("describes the running environment without the payment key", async () => {
  const response = await fetch(`${baseUrl}/api/info`);

  assert.deepEqual(await response.json(), {
    environment: "staging",
    version: packageJson.version,
    paymentMode: "sandbox",
  });
});

test("places an order", async () => {
  const response = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    body: JSON.stringify({ items: [{ productId: "headphones", quantity: 1 }] }),
  });
  const order = await response.json();

  assert.equal(response.status, 201);
  assert.ok(order.id);
  assert.equal(order.total, 10000);
  assert.equal(order.paymentMode, "sandbox");
});
