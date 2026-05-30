"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { buildWhatsappLink, cartTotal, getCartItems, type CartItem, updateCartItemQuantity } from "@/lib/cart";
import { formatCurrency } from "@/lib/api";
import styles from "./carrinho.module.css";

export default function CarrinhoPage() {
  const [items, setItems] = useState<CartItem[]>(() => getCartItems());
  const total = useMemo(() => cartTotal(items), [items]);

  function refreshCart() {
    setItems(getCartItems());
  }

  useEffect(() => {
    window.addEventListener("marieclaire-cart-updated", refreshCart);
    return () => window.removeEventListener("marieclaire-cart-updated", refreshCart);
  }, []);

  function updateQuantity(id: string, quantity: number) {
    updateCartItemQuantity(id, quantity);
    refreshCart();
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <h1>Carrinho</h1>
        {items.length ? (
          <section className={styles.layout}>
            <div className={styles.items}>
              {items.map((item) => (
                <article key={item.id} className={styles.item}>
                  <Image src={item.image} alt={item.name} width={120} height={120} />
                  <div>
                    <h2>{item.name}</h2>
                    <p>{formatCurrency(item.unitPrice)}</p>
                    <div className={styles.quantity}>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className={styles.summary}>
              <h2>Resumo</h2>
              <p>
                Total <strong>{formatCurrency(total)}</strong>
              </p>
              <a href={buildWhatsappLink(items)} target="_blank" rel="noopener noreferrer">
                Finalizar pelo WhatsApp
              </a>
            </aside>
          </section>
        ) : (
          <div className={styles.empty}>
            <p>Seu carrinho esta vazio.</p>
            <Link href="/catalogo">Ver catalogo</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
