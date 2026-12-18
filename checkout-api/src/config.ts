export type Config = {
  environment: string;
  paymentMode: "sandbox" | "live";
  paymentApiKey: string;
};

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const paymentMode = readVariable(env, "PAYMENT_MODE");

  if (paymentMode !== "sandbox" && paymentMode !== "live") {
    throw new Error(`Invalid PAYMENT_MODE: ${paymentMode}`);
  }

  return {
    environment: readVariable(env, "APP_ENV"),
    paymentMode,
    paymentApiKey: readVariable(env, "PAYMENT_API_KEY"),
  }
}

function readVariable(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];

  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
