export type CartItem = {
  id: string;
  slug?: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
};

const CART_KEY = "marieclaire.cart";
const EMPTY_CART: CartItem[] = [];

let lastCartRaw: string | null = null;
let lastCartSnapshot: CartItem[] = EMPTY_CART;

function emitCartUpdated(detail?: { action?: string; item?: CartItem }) {
  window.dispatchEvent(new CustomEvent("marieclaire-cart-updated", { detail }));
}

export function getCartItems(): CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartItem[];
  } catch {
    return [];
  }
}

export function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") {
    return EMPTY_CART;
  }

  const rawCart = localStorage.getItem(CART_KEY) ?? "[]";
  if (rawCart === lastCartRaw) {
    return lastCartSnapshot;
  }

  lastCartRaw = rawCart;

  try {
    lastCartSnapshot = JSON.parse(rawCart) as CartItem[];
  } catch {
    lastCartSnapshot = EMPTY_CART;
  }

  return lastCartSnapshot;
}

export function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

export function subscribeToCart(listener: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("marieclaire-cart-updated", listener);
  window.addEventListener("storage", listener);

  return () => {
    window.removeEventListener("marieclaire-cart-updated", listener);
    window.removeEventListener("storage", listener);
  };
}

export function saveCartItems(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  emitCartUpdated();
}

export function addCartItem(item: Omit<CartItem, "quantity">, quantity = 1) {
  const items = getCartItems();
  const existing = items.find((cartItem) => cartItem.id === item.id);

  if (existing) {
    existing.quantity += quantity;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    emitCartUpdated({ action: "add", item: existing });
    return;
  }

  const newItem = { ...item, quantity };
  localStorage.setItem(CART_KEY, JSON.stringify([...items, newItem]));
  emitCartUpdated({ action: "add", item: newItem });
}

export function updateCartItemQuantity(id: string, quantity: number) {
  const items = getCartItems()
    .map((item) => (item.id === id ? { ...item, quantity } : item))
    .filter((item) => item.quantity > 0);
  saveCartItems(items);
}

export function removeCartItem(id: string) {
  saveCartItems(getCartItems().filter((item) => item.id !== id));
}

export function clearCart() {
  saveCartItems([]);
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function buildWhatsappLink(items: CartItem[]) {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5581997551188";
  const lines = items.map(
    (item) => `- ${item.quantity}x ${item.name} (${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(item.unitPrice)})`
  );
  const total = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cartTotal(items));
  const message = encodeURIComponent(`Ola, quero fazer uma encomenda:\n${lines.join("\n")}\n\nTotal: ${total}`);

  return `https://wa.me/${phone}?text=${message}`;
}
