"use client";

import { useEffect, useRef, useState } from "react";
import { addCartItem } from "@/lib/cart";
import styles from "./add-to-cart-button.module.css";

type AddToCartButtonProps = {
  className?: string;
  product: {
    id: string;
    slug?: string;
    name: string;
    image: string;
    unitPrice: number;
  };
};

export default function AddToCartButton({ className, product }: AddToCartButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "added">("idle");
  const loadingTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  function handleClick() {
    if (status !== "idle") return;

    setStatus("loading");
    loadingTimerRef.current = window.setTimeout(() => {
      addCartItem(product);
      setStatus("added");
      resetTimerRef.current = window.setTimeout(() => setStatus("idle"), 1600);
    }, 650);
  }

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) window.clearTimeout(loadingTimerRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const label = status === "loading" ? "Adicionando" : status === "added" ? "Adicionado" : "Adicionar ao carrinho";

  return (
    <button
      className={[styles.button, className].filter(Boolean).join(" ")}
      type="button"
      onClick={handleClick}
      disabled={status === "loading"}
      data-state={status}
      aria-live="polite"
      aria-busy={status === "loading"}
    >
      {status === "loading" ? <span className={styles.spinner} aria-hidden="true" /> : null}
      <span>{label}</span>
    </button>
  );
}
