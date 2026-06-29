import Link from "next/link";
import { notFound } from "next/navigation";
import DynamicImage from "@/components/DynamicImage";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AddToCartButton from "@/features/cart/components/AddToCartButton";
import FloatingCart from "@/features/cart/components/FloatingCart";
import { apiFetch, formatCurrency, formatDate, type ApiProduct } from "@/lib/api";
import styles from "./produto.module.css";

type ProductDetail = ApiProduct & {
  reviews?: Array<{
    id: string;
    customerName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
};

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await apiFetch<ProductDetail | null>(`/products/slug/${slug}`, null);

  if (!product) {
    notFound();
  }

  const hasPromotion = Boolean(product.promotionalPrice);
  const displayPrice = hasPromotion ? product.promotionalPrice : product.price;
  const unitPrice = Number(displayPrice);
  const image = product.imageUrl || "/figma/catalogo/review-1.png";

  return (
    <>
      <Header />
      <main className={styles.page}>
        <Link className={styles.backLink} href="/catalogo">
          Voltar ao catalogo
        </Link>

        <section className={styles.product}>
          <div className={styles.imageWrap}>
            <DynamicImage src={image} alt={product.name} width={720} height={900} priority />
          </div>

          <div className={styles.info}>
            <p className={styles.category}>{product.category?.name ?? "Marie Claire"}</p>
            <h1>{product.name}</h1>
            <p className={styles.description}>{product.description ?? "Doce artesanal feito com carinho."}</p>
            <p className={styles.priceLine}>
              <strong>{formatCurrency(displayPrice)}</strong>
              {hasPromotion ? <span>{formatCurrency(product.price)}</span> : null}
            </p>
            <p className={styles.stock}>
              {product.stockStatus === "UNAVAILABLE" ? "Indisponivel" : "Disponivel para encomenda"}
            </p>
            <AddToCartButton
              className={styles.addButton}
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                image,
                unitPrice,
              }}
            />
          </div>
        </section>

        <section className={styles.reviews}>
          <h2>Avaliacoes</h2>
          {product.reviews?.length ? (
            <div className={styles.reviewGrid}>
              {product.reviews.map((review) => (
                <article key={review.id}>
                  <strong>{review.customerName}</strong>
                  <span>{formatDate(review.createdAt)}</span>
                  <p>{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <p>Ainda nao ha avaliacoes para este produto.</p>
          )}
        </section>
      </main>
      <FloatingCart />
      <Footer />
    </>
  );
}
