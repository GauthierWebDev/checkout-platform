import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import packageJson from "../package.json" with { type: "json" };
import { InvalidCartError, parseCart } from "./cart.ts";
import type { Config } from "./config.ts";
import { calculateTotal, PRODUCTS } from "./pricing.ts";

const MAX_BODY_LENGTH = 10000;

export function createApp(config: Config) {
  return createServer(async (request, response) => {
    try {
      await handleRequest(request, response, config);
    } catch (error) {
      if (error instanceof InvalidCartError) {
        sendJson(response, 400, { error: error.message });
        return;
      }

      console.trace(error);
      sendJson(response, 500, { error: "Internal error" });
    }
  });
}

async function handleRequest(request: IncomingMessage, response: ServerResponse, config: Config) {
  switch (`${request.method} ${request.url}`) {
    case "GET /healthz":
      return sendJson(response, 200, { status: "ok" });
    case "GET /api/info":
      return sendJson(response, 200, {
        environment: config.environment,
        version: packageJson.version,
        paymentMode: config.paymentMode,
      });
    case "GET /api/products":
      return sendJson(response, 200, PRODUCTS);
    case "POST /api/quote": {
      const items = parseCart(await readBody(request));
      return sendJson(response, 200, { total: calculateTotal(items) });
    }
    case "POST /api/orders": {
      const items = parseCart(await readBody(request));
      // * Paiement simulé (aucun prestataire n'est appelé, la clé ne sort jamais de l'API)
      return sendJson(response, 201, {
        id: randomUUID(),
        total: calculateTotal(items),
        paymentMode: config.paymentMode,
      });
    }
    default:
      return sendJson(response, 404, { error: "Not found" });
  }
}

async function readBody(request: IncomingMessage): Promise<string> {
  let body = "";

  request.setEncoding("utf8");
  for await (const chunk of request) {
    body += chunk;
    if (body.length > MAX_BODY_LENGTH) {
      throw new InvalidCartError("Body is too large");
    }
  }

  return body;
}

function sendJson(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}
