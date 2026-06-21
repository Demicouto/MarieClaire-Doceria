import Image from "next/image";
import Link from "next/link";
import DynamicImage from "@/components/DynamicImage";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import AddToCartButton from "@/features/cart/components/AddToCartButton";
import FloatingCart from "@/features/cart/components/FloatingCart";
import styles from "./catalogo.module.css";
import { apiFetch, formatCurrency, formatDate, type ApiCategory, type ApiProduct, type ApiReview } from "@/lib/api";

const fallbackProducts = [
  {
    name: "Brownie recheado",
    price: "R$ 151,20",
    oldPrice: "R$ 168,00",
    image: "/figma/catalogo/review-1.png",
  },
  {
    name: "Brownie com gotas",
    price: "R$ 6.00",
    oldPrice: "R$ 6,66",
    image: "/figma/catalogo/review-2.png",
  },
  {
    name: "Cookie recheado com nutella",
    price: "R$ 8,00",
    oldPrice: "R$ 8,88",
    image: "/figma/catalogo/review-3-75bce8.png",
  },
  {
    name: "Brownie tradicional",
    price: "R$ 5.00",
    oldPrice: "R$ 5,55",
    image: "/figma/catalogo/review-4.png",
  },
];

const fallbackReviews = [
  {
    quote: "Simplesmente perfeito! O melhor brownie que comemos na faculdade",
    product: "Brownie Tradicional",
    date: "27/04/2026",
    image: "/figma/catalogo/review-1.png",
  },
  {
    quote: "Tudo da Marie Claire e perfeito. Vai comer doce/acucar? na boa, coma algo que presta.",
    product: "Brownie Recheado",
    date: "28/04/2026",
    image: "/figma/catalogo/review-2.png",
  },
  {
    quote: "Excelente",
    product: "Cookie recheado com nutella",
    date: "30/04/2026",
    image: "/figma/catalogo/review-3-75bce8.png",
  },
  {
    quote: "Maravilhoso. O melhor brownie que ja provei",
    product: "Brownie Tradicional",
    date: "12/04/2026",
    image: "/figma/catalogo/review-4.png",
  },
];

function mapProduct(product: ApiProduct) {
  const hasPromotion = Boolean(product.promotionalPrice);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: formatCurrency(hasPromotion ? product.promotionalPrice : product.price),
    oldPrice: hasPromotion ? formatCurrency(product.price) : "",
    image: product.imageUrl || "/figma/catalogo/review-1.png",
    unitPrice: Number(hasPromotion ? product.promotionalPrice : product.price),
  };
}

type ProductCard = ReturnType<typeof mapProduct>;
type FallbackProduct = (typeof fallbackProducts)[number];

function isProductCard(product: ProductCard | FallbackProduct): product is ProductCard {
  return "id" in product && typeof product.id === "string";
}

function mapReview(review: ApiReview) {
  return {
    id: review.id,
    quote: review.comment,
    product: review.product?.name ?? review.customerName,
    date: formatDate(review.createdAt),
    image: review.imageUrl || review.product?.imageUrl || "/figma/catalogo/review-1.png",
  };
}

type CatalogoPageProps = {
  searchParams: Promise<{
    search?: string;
    category?: string;
  }>;
};

export default async function CatalogoPage({ searchParams }: CatalogoPageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);

  const [apiProducts, apiReviews, categories] = await Promise.all([
    apiFetch<ApiProduct[]>(`/products${query.toString() ? `?${query.toString()}` : ""}`, []),
    apiFetch<ApiReview[]>("/reviews", []),
    apiFetch<ApiCategory[]>("/categories", []),
  ]);
  const products: Array<ProductCard | FallbackProduct> = apiProducts.length ? apiProducts.map(mapProduct) : fallbackProducts;
  const reviews = apiReviews.length ? apiReviews.map(mapReview) : fallbackReviews;

  return (
    <>
      <Header />
      <main className={styles.catalogoPage}>
        <section className={styles.catalogSection}>
          <h1 className={styles.catalogTitle}>Catalogo</h1>

          <div className={styles.filters}>
            <Link className={!params.category ? styles.activeFilter : ""} href="/catalogo">
              Todos
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                className={params.category === category.slug ? styles.activeFilter : ""}
                href={`/catalogo?category=${category.slug}`}
              >
                {category.name}
              </Link>
            ))}
            {params.search ? <span>Busca: {params.search}</span> : null}
          </div>

          <div className={styles.productViewport}>
            <div className={styles.productTrack}>
              {products.map((product, index) => (
                <article key={`${product.name}-${index}`} className={styles.productCard}>
                  <div className={styles.productImageWrap}>
                    <Link href={isProductCard(product) ? `/produto/${product.slug}` : "/catalogo"}>
                      <DynamicImage src={product.image} alt={product.name} width={450} height={600} />
                    </Link>
                    <span className={styles.discountBadge}>-10%</span>
                    {isProductCard(product) ? (
                      <AddToCartButton
                        className={styles.addButton}
                        product={{
                          id: product.id,
                          slug: product.slug,
                          name: product.name,
                          image: product.image,
                          unitPrice: product.unitPrice,
                        }}
                      />
                    ) : null}
                  </div>

                  <div className={styles.productInfo}>
                    <h2>{product.name}</h2>
                    <p className={styles.priceWrap}>
                      <span className={styles.price}>{product.price}</span>
                      {product.oldPrice ? <span className={styles.oldPrice}>{product.oldPrice}</span> : null}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {!apiProducts.length && (params.search || params.category) ? (
            <p className={styles.emptyState}>Nenhum produto encontrado para esse filtro.</p>
          ) : null}
        </section>

        <section className={styles.reviewsSection}>
          <header className={styles.reviewsHeader}>
            <h2>Deixe os clientes falarem por nos</h2>
            <p>
              de {reviews.length} avaliacoes <span aria-hidden="true">*</span>
            </p>
          </header>

          <div className={styles.reviewsViewport}>
            <div className={styles.reviewsTrack}>
              {reviews.map((review) => (
                <article key={`${review.product}-${review.date}`} className={styles.reviewCard}>
                  <div className={styles.reviewImageWrap}>
                    <DynamicImage src={review.image} alt={review.product} width={491} height={737} />
                  </div>

                  <div className={styles.reviewBody}>
                    <Image src="/figma/stars.svg" alt="5 estrelas" width={108} height={20} />
                    <p className={styles.reviewQuote}>{review.quote}</p>
                    <p className={styles.reviewMeta}>{review.product}</p>
                    <p className={styles.reviewMeta}>{review.date}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <FloatingCart />
      <Footer />
    </>
  );
}
