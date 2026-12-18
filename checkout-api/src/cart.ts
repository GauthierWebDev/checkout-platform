export type CartItem = { productId: string; quantity: number };

export class InvalidCartError extends Error { }

export function parseCart(body: string): CartItem[] {
  const items = parseJson(body)?.items;

  if (!Array.isArray(items) || !items.every(isCartItem)) {
    throw new InvalidCartError("Expected { items: [{ productId, quantity }] }");
  }

  return items;
}

function parseJson(body: string) {
  try {
    return JSON.parse(body);
  } catch {
    throw new InvalidCartError("Body is not valid JSON");
  }
}

function isCartItem(item: any): item is CartItem {
  return typeof item?.productId === "string" && typeof item?.quantity === "number";
}
