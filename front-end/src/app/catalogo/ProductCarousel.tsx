"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import styles from "./catalogo.module.css";

type ProductCarouselProps = {
  children: ReactNode;
};

export default function ProductCarousel({ children }: ProductCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateControls = useCallback(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const maxScroll = viewport.scrollWidth - viewport.clientWidth;
    setCanScrollPrev(viewport.scrollLeft > 4);
    setCanScrollNext(viewport.scrollLeft < maxScroll - 4);
  }, []);

  const scrollProducts = useCallback((direction: "previous" | "next") => {
    const viewport = viewportRef.current;
    const firstCard = viewport?.querySelector<HTMLElement>(`.${styles.productCard}`);

    if (!viewport || !firstCard) return;

    const cardGap = Number.parseFloat(getComputedStyle(viewport).getPropertyValue("--carousel-gap")) || 30;
    const scrollDistance = firstCard.offsetWidth + cardGap;

    viewport.scrollBy({
      left: direction === "next" ? scrollDistance : -scrollDistance,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    updateControls();
    viewport.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);

    return () => {
      viewport.removeEventListener("scroll", updateControls);
      window.removeEventListener("resize", updateControls);
    };
  }, [updateControls]);

  return (
    <div className={styles.productCarousel}>
      <button
        className={`${styles.carouselButton} ${styles.carouselButtonPrev}`}
        type="button"
        onClick={() => scrollProducts("previous")}
        aria-label="Ver produtos anteriores"
        disabled={!canScrollPrev}
      >
        <span aria-hidden="true">{"<"}</span>
      </button>

      <div className={styles.productViewport} ref={viewportRef}>
        <div className={styles.productTrack}>{children}</div>
      </div>

      <button
        className={`${styles.carouselButton} ${styles.carouselButtonNext}`}
        type="button"
        onClick={() => scrollProducts("next")}
        aria-label="Ver proximos produtos"
        disabled={!canScrollNext}
      >
        <span aria-hidden="true">{">"}</span>
      </button>
    </div>
  );
}
