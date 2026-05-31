"use client";

import { useState } from "react";
import { addCartItem } from "@/lib/cart";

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
  const [added, setAdded] = useState(false);

  function handleClick() {
    addCartItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button className={className} type="button" onClick={handleClick}>
      {added ? "Adicionado" : "Adicionar ao carrinho"}
    </button>
  );
}
