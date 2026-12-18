import { type CartItem, InvalidCartError } from "./cart.ts";

export type Product = {
  id: string;
  name: string;
  price: number;
}

export const PRODUCTS: Product[] = [
  { id: "headphones", name: "Casque audio", price: 10000 },
  { id: "keyboard", name: "Clavier", price: 5000 },
  { id: "mouse", name: "Souris", price: 2500 },
];

export function calculateTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + calculateItemPrice(item), 0);
}

function calculateItemPrice({ productId, quantity }: CartItem): number {
  const product = PRODUCTS.find(({ id }) => id === productId);

  if (!product) throw new InvalidCartError(`Unknown product: ${productId}`);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new InvalidCartError(`Invalid quantity: ${quantity}`);
  }

  return product.price * quantity;
}
