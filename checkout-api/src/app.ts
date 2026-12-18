import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { PRODUCTS } from "./pricing.ts";

export function createApp() {
  return createServer(handleRequest);
}

function handleRequest(request: IncomingMessage, response: ServerResponse) {
  switch (`${request.method} ${request.url}`) {
    case "GET /healthz":
      return sendJson(response, 200, { status: "ok" });
    case "GET /api/products":
      return sendJson(response, 200, PRODUCTS);
    default:
      return sendJson(response, 404, { error: "Not found" });
  }
}

function sendJson(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}
