"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { apiRequest, authHeaders, formatCurrency, type ApiCategory, type ApiProduct } from "@/lib/api";
import styles from "./admin.module.css";

type Summary = {
  totalSales: number;
  totalRevenue: string | number;
  totalCost: string | number;
  totalProfit: string | number;
  productsCount: number;
  ingredientsCount: number;
  customersCount: number;
};

type Ingredient = {
  id: string;
  name: string;
  unit: string;
  availableQuantity: string | number;
  unitCost: string | number;
};

type Sale = {
  id: string;
  customerName?: string | null;
  totalAmount: string | number;
  profit: string | number;
  soldAt: string;
};

const emptySummary: Summary = {
  totalSales: 0,
  totalRevenue: 0,
  totalCost: 0,
  totalProfit: 0,
  productsCount: 0,
  ingredientsCount: 0,
  customersCount: 0,
};

export default function AdminPage() {
  const [hasToken] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(localStorage.getItem("marieclaire.token"));
  });
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const selectedProductOptions = useMemo(() => products.filter((product) => product.stockStatus !== "UNAVAILABLE"), [products]);

  async function loadAdminData() {
    const headers = authHeaders();

    if (!("Authorization" in headers)) {
      return;
    }

    try {
      const [summaryData, categoryData, productData, ingredientData, saleData] = await Promise.all([
        apiRequest<Summary>("/admin/dashboard/summary", { headers }),
        apiRequest<ApiCategory[]>("/categories", { headers }),
        apiRequest<ApiProduct[]>("/products?includeInactive=true", { headers }),
        apiRequest<Ingredient[]>("/admin/ingredients", { headers }),
        apiRequest<Sale[]>("/admin/sales", { headers }),
      ]);

      setSummary(summaryData);
      setCategories(categoryData);
      setProducts(productData);
      setIngredients(ingredientData);
      setSales(saleData);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel carregar o painel.");
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadAdminData);
  }, []);

  async function handleCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await apiRequest("/admin/categories", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name: formData.get("name") }),
    });
    event.currentTarget.reset();
    await loadAdminData();
  }

  async function handleProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await apiRequest("/admin/products", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        name: formData.get("name"),
        description: formData.get("description"),
        price: Number(formData.get("price")),
        promotionalPrice: formData.get("promotionalPrice") ? Number(formData.get("promotionalPrice")) : undefined,
        costPrice: formData.get("costPrice") ? Number(formData.get("costPrice")) : 0,
        imageUrl: formData.get("imageUrl") || undefined,
        categoryId: formData.get("categoryId") || undefined,
        featured: formData.get("featured") === "on",
      }),
    });
    event.currentTarget.reset();
    await loadAdminData();
  }

  async function handleIngredient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await apiRequest("/admin/ingredients", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        name: formData.get("name"),
        unit: formData.get("unit"),
        availableQuantity: Number(formData.get("availableQuantity")),
        unitCost: Number(formData.get("unitCost")),
      }),
    });
    event.currentTarget.reset();
    await loadAdminData();
  }

  async function handleSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await apiRequest("/admin/sales", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        customerName: formData.get("customerName") || undefined,
        customerPhone: formData.get("customerPhone") || undefined,
        items: [
          {
            productId: formData.get("productId"),
            quantity: Number(formData.get("quantity")),
          },
        ],
      }),
    });
    event.currentTarget.reset();
    await loadAdminData();
  }

  async function removeProduct(id: string) {
    await apiRequest(`/admin/products/${id}`, { method: "DELETE", headers: authHeaders() });
    await loadAdminData();
  }

  async function removeIngredient(id: string) {
    await apiRequest(`/admin/ingredients/${id}`, { method: "DELETE", headers: authHeaders() });
    await loadAdminData();
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <header className={styles.header}>
          <h1>Painel admin</h1>
          <p>Gerencie catalogo, estoque, vendas e indicadores da doceria.</p>
        </header>

        {!hasToken ? (
          <section className={styles.notice}>
            <p>Entre com uma conta administradora para acessar o painel.</p>
            <Link href="/Auth/login">Entrar</Link>
          </section>
        ) : (
          <>
            {message ? <p className={styles.message}>{message}</p> : null}

            <section className={styles.metrics}>
              <article>
                <span>Vendas</span>
                <strong>{summary.totalSales}</strong>
              </article>
              <article>
                <span>Receita</span>
                <strong>{formatCurrency(summary.totalRevenue)}</strong>
              </article>
              <article>
                <span>Lucro</span>
                <strong>{formatCurrency(summary.totalProfit)}</strong>
              </article>
              <article>
                <span>Produtos</span>
                <strong>{summary.productsCount}</strong>
              </article>
            </section>

            <section className={styles.grid}>
              <form className={styles.panel} onSubmit={handleCategory}>
                <h2>Nova categoria</h2>
                <input name="name" placeholder="Nome" required />
                <button type="submit">Salvar categoria</button>
              </form>

              <form className={styles.panel} onSubmit={handleProduct}>
                <h2>Novo produto</h2>
                <input name="name" placeholder="Nome" required />
                <textarea name="description" placeholder="Descricao" />
                <input name="price" type="number" step="0.01" placeholder="Preco" required />
                <input name="promotionalPrice" type="number" step="0.01" placeholder="Preco promocional" />
                <input name="costPrice" type="number" step="0.01" placeholder="Custo" />
                <input name="imageUrl" placeholder="URL ou caminho da imagem" />
                <select name="categoryId" defaultValue="">
                  <option value="">Sem categoria</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <label className={styles.checkbox}>
                  <input name="featured" type="checkbox" /> Destaque
                </label>
                <button type="submit">Salvar produto</button>
              </form>

              <form className={styles.panel} onSubmit={handleIngredient}>
                <h2>Novo ingrediente</h2>
                <input name="name" placeholder="Nome" required />
                <input name="unit" placeholder="Unidade: kg, un..." required />
                <input name="availableQuantity" type="number" step="0.001" placeholder="Quantidade" required />
                <input name="unitCost" type="number" step="0.01" placeholder="Custo unitario" required />
                <button type="submit">Salvar ingrediente</button>
              </form>

              <form className={styles.panel} onSubmit={handleSale}>
                <h2>Registrar venda</h2>
                <input name="customerName" placeholder="Cliente" />
                <input name="customerPhone" placeholder="Telefone" />
                <select name="productId" required defaultValue="">
                  <option value="">Produto vendido</option>
                  {selectedProductOptions.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
                <input name="quantity" type="number" min="1" defaultValue="1" required />
                <button type="submit">Registrar venda</button>
              </form>
            </section>

            <section className={styles.lists}>
              <div className={styles.panel}>
                <h2>Produtos</h2>
                {products.map((product) => (
                  <p key={product.id}>
                    {product.name} <button type="button" onClick={() => removeProduct(product.id)}>Desativar</button>
                  </p>
                ))}
              </div>
              <div className={styles.panel}>
                <h2>Ingredientes</h2>
                {ingredients.map((ingredient) => (
                  <p key={ingredient.id}>
                    {ingredient.name} ({ingredient.availableQuantity} {ingredient.unit}){" "}
                    <button type="button" onClick={() => removeIngredient(ingredient.id)}>Excluir</button>
                  </p>
                ))}
              </div>
              <div className={styles.panel}>
                <h2>Vendas</h2>
                {sales.map((sale) => (
                  <p key={sale.id}>
                    {sale.customerName ?? "Cliente"} - {formatCurrency(sale.totalAmount)} - lucro {formatCurrency(sale.profit)}
                  </p>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
