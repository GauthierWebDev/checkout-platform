import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "../src/config.ts";

const validEnv = {
  APP_ENV: "staging",
  PAYMENT_MODE: "sandbox",
  PAYMENT_API_KEY: "fake-key",
};

test("reads the configuration of the environment", () => {
  assert.deepEqual(loadConfig(validEnv), {
    environment: "staging",
    paymentMode: "sandbox",
    paymentApiKey: "fake-key",
  });
});

test("refuses a missing variable", () => {
  for (const name of Object.keys(validEnv)) {
    assert.throws(() => loadConfig({ ...validEnv, [name]: "" }), new RegExp(name));
  }
});

test("refuses an unknown payment mode", () => {
  assert.throws(() => loadConfig({ ...validEnv, PAYMENT_MODE: "test" }), /PAYMENT_MODE/);
});
