"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import DynamicImage from "@/components/DynamicImage";
import {
  cartTotal,
  clearCart,
  getCartSnapshot,
  getServerCartSnapshot,
  removeCartItem,
  subscribeToCart,
  type CartItem,
  updateCartItemQuantity,
} from "@/lib/cart";
import { formatCurrency } from "@/lib/api";
import styles from "./floating-cart.module.css";

type CartEvent = CustomEvent<{ action?: string; item?: CartItem }>;

export default function FloatingCart() {
  const items = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const total = useMemo(() => cartTotal(items), [items]);
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  useEffect(() => {
    function showAddedToast(event: Event) {
      const cartEvent = event as CartEvent;

      if (cartEvent.detail?.action === "add" && cartEvent.detail.item) {
        setOpen(true);
        setToast(`${cartEvent.detail.item.name} adicionado ao carrinho`);
        window.setTimeout(() => setToast(""), 2600);
      }
    }

    window.addEventListener("marieclaire-cart-updated", showAddedToast);
    return () => window.removeEventListener("marieclaire-cart-updated", showAddedToast);
  }, []);

  function updateQuantity(id: string, quantity: number) {
    updateCartItemQuantity(id, quantity);
  }

  function removeItem(id: string) {
    removeCartItem(id);
  }

  function clearItems() {
    clearCart();
  }

  return (
    <>
      {toast ? <div className={styles.toast}>{toast}</div> : null}

      <button className={styles.floatingButton} type="button" onClick={() => setOpen(true)} aria-label="Abrir carrinho">
        <span>Carrinho</span>
        {count ? <b>{count}</b> : null}
      </button>

      {open ? (
        <div className={styles.overlay}>
          <aside className={styles.drawer} aria-label="Carrinho">
            <header>
              <div>
                <h2>Carrinho</h2>
                <p>{count ? `${count} item${count === 1 ? "" : "s"}` : "Nenhum item adicionado"}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar carrinho">
                Fechar
              </button>
            </header>

            {items.length ? (
              <>
                <div className={styles.items}>
                  {items.map((item) => (
                    <article key={item.id}>
                      <DynamicImage src={item.image} alt={item.name} width={72} height={72} />
                      <div>
                        <h3>{item.name}</h3>
                        <p>{formatCurrency(item.unitPrice)}</p>
                        <div className={styles.quantity}>
                          <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                            +
                          </button>
                          <button type="button" onClick={() => removeItem(item.id)}>
                            Remover
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <footer>
                  <p>
                    Total <strong>{formatCurrency(total)}</strong>
                  </p>
                  <Link href="/carrinho">Finalizar pedido</Link>
                  <button type="button" onClick={clearItems}>
                    Limpar carrinho
                  </button>
                </footer>
              </>
            ) : (
              <div className={styles.empty}>
                <p>Seu carrinho está vazio.</p>
                <button type="button" onClick={() => setOpen(false)}>
                  Continuar comprando
                </button>
              </div>
            )}
          </aside>
        </div>
      ) : null}
    </>
  );
}
