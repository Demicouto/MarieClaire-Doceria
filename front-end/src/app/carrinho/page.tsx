"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import DynamicImage from "@/components/DynamicImage";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
  buildWhatsappLink,
  cartTotal,
  clearCart,
  getCartItems,
  removeCartItem,
  type CartItem,
  updateCartItemQuantity,
} from "@/lib/cart";
import { formatCurrency } from "@/lib/api";
import { createWhatsappCheckout } from "@/services/orders";
import { getStoredUser } from "@/store/authStore";
import styles from "./carrinho.module.css";

export default function CarrinhoPage() {
  const [items, setItems] = useState<CartItem[]>(() => getCartItems());
  const [showClearModal, setShowClearModal] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [profileRequired, setProfileRequired] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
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

  function removeItem(id: string) {
    removeCartItem(id);
    refreshCart();
  }

  function confirmClearCart() {
    clearCart();
    setItems([]);
    setShowClearModal(false);
  }

  async function finishByWhatsapp() {
    const user = getStoredUser();
    setProfileRequired(false);

    if (!user) {
      setCheckoutMessage("Entre na sua conta para salvar o pedido no historico antes de chamar no WhatsApp.");
      return;
    }

    const phoneDigits = user.phone?.replace(/\D/g, "") ?? "";

    if (!user.name?.trim() || user.name.trim().length < 2 || phoneDigits.length < 8) {
      setCheckoutMessage("Cadastre seu nome e telefone no perfil antes de realizar um pedido.");
      setProfileRequired(true);
      return;
    }

    setCheckingOut(true);
    setCheckoutMessage("");

    try {
      await createWhatsappCheckout({
        items,
        customerName: user.name,
        customerPhone: user.phone,
        notes: "Pedido iniciado pelo carrinho e finalizado pelo WhatsApp.",
      });

      window.open(buildWhatsappLink(items), "_blank", "noopener,noreferrer");
      clearCart();
      setItems([]);
    } catch (error) {
      setCheckoutMessage(error instanceof Error ? error.message : "Nao foi possivel registrar o pedido.");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <header className={styles.hero}>
          <span>Encomenda</span>
          <h1>Carrinho</h1>
          <p>Revise seus doces antes de registrar o pedido e finalizar pelo WhatsApp.</p>
        </header>

        {items.length ? (
          <section className={styles.layout}>
            <div className={styles.items}>
              {items.map((item) => (
                <article key={item.id} className={styles.item}>
                  <DynamicImage src={item.image} alt={item.name} width={140} height={140} />
                  <div className={styles.itemInfo}>
                    <h2>{item.name}</h2>
                    <p>{formatCurrency(item.unitPrice)} cada</p>
                    <div className={styles.quantity}>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                    <button className={styles.removeItem} type="button" onClick={() => removeItem(item.id)}>
                      Remover item
                    </button>
                  </div>
                  <strong>{formatCurrency(item.unitPrice * item.quantity)}</strong>
                </article>
              ))}
            </div>

            <aside className={styles.summary}>
              <h2>Resumo</h2>
              <p>
                Produtos <strong>{items.reduce((sum, item) => sum + item.quantity, 0)}</strong>
              </p>
              <p>
                Total estimado <strong>{formatCurrency(total)}</strong>
              </p>
              {checkoutMessage ? (
                <span className={styles.message}>
                  {checkoutMessage}
                  {profileRequired ? <Link href="/perfil">Completar cadastro</Link> : null}
                </span>
              ) : null}
              <button type="button" onClick={finishByWhatsapp} disabled={checkingOut}>
                {checkingOut ? "Registrando..." : "Finalizar pelo WhatsApp"}
              </button>
              <button className={styles.clearButton} type="button" onClick={() => setShowClearModal(true)}>
                Remover todos os itens
              </button>
            </aside>
          </section>
        ) : (
          <div className={styles.empty}>
            <p>Seu carrinho esta vazio.</p>
            <Link href="/catalogo">Ver catalogo</Link>
          </div>
        )}

        {showClearModal ? (
          <div className={styles.modalOverlay} role="presentation">
            <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="clear-cart-title">
              <h2 id="clear-cart-title">Remover todos os itens?</h2>
              <p>Essa acao limpa o carrinho atual. Voce pode adicionar os produtos novamente pelo catalogo.</p>
              <div>
                <button type="button" onClick={confirmClearCart}>
                  Sim, limpar carrinho
                </button>
                <button type="button" onClick={() => setShowClearModal(false)}>
                  Cancelar
                </button>
              </div>
            </section>
          </div>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
