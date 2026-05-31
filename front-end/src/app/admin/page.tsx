"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Footer from "@/components/layout/Footer";
import { apiRequest, authHeaders, formatCurrency, formatDate, type ApiCategory, type ApiProduct } from "@/lib/api";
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

const navItems = ["Dashboard", "Ingredientes", "Produtos", "Vendas", "Pedidos", "Avaliacoes", "Metricas", "Configuracoes"];
const fallbackChart = [32, 58, 49, 71, 43, 66, 78, 44, 62];
const fallbackBars = [22, 32, 40, 28, 42, 38, 12, 25, 46, 36, 51, 29, 68, 41, 78, 36, 55, 62, 84, 71, 48, 92];

function toNumber(value: string | number | null | undefined) {
  return Number(value ?? 0);
}

function buildLinePoints(values: number[]) {
  const numbers = values.length ? values : fallbackChart;
  const max = Math.max(...numbers, 1);
  return numbers
    .map((value, index) => {
      const x = numbers.length === 1 ? 0 : (index / (numbers.length - 1)) * 100;
      const y = 82 - (value / max) * 58;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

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
  const lowIngredients = useMemo(
    () => ingredients.filter((ingredient) => toNumber(ingredient.availableQuantity) <= 1).slice(0, 6),
    [ingredients],
  );
  const recentSales = useMemo(() => sales.slice(0, 4), [sales]);
  const chartValues = useMemo(() => sales.slice(0, 9).map((sale) => toNumber(sale.totalAmount)).reverse(), [sales]);
  const linePoints = buildLinePoints(chartValues);
  const areaPoints = `0,88 ${linePoints} 100,88`;
  const barValues = useMemo(() => {
    const cost = toNumber(summary.totalCost);
    const profit = toNumber(summary.totalProfit);
    if (!cost && !profit) return fallbackBars;
    return Array.from({ length: 22 }, (_, index) => {
      const base = index % 2 === 0 ? cost : profit;
      return Math.max(14, Math.round((base / Math.max(cost, profit, 1)) * (34 + (index % 5) * 11)));
    });
  }, [summary.totalCost, summary.totalProfit]);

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
      <main className={styles.page}>
        {!hasToken ? (
          <section className={styles.notice} aria-label="Acesso restrito">
            <Image src="/figma/logo-main.svg" alt="Marie Claire" width={240} height={72} />
            <p>Entre com uma conta administradora para acessar o painel.</p>
            <Link href="/auth/login">Entrar</Link>
          </section>
        ) : (
          <div className={styles.shell}>
            <aside className={styles.sidebar} aria-label="Administracao">
              <Link className={styles.sidebarLogo} href="/">
                <Image src="/figma/logo-main.svg" alt="Marie Claire" width={230} height={70} priority />
              </Link>

              <nav className={styles.sideNav} aria-label="Menu do painel">
                {navItems.map((item, index) => (
                  <a className={index === 0 ? styles.activeNav : undefined} href={index === 0 ? "#dashboard" : "#operacoes"} key={item}>
                    <span />
                    {item}
                  </a>
                ))}
              </nav>

              <div className={styles.adminCard}>
                <strong>MC</strong>
                <span>Marie Claire<br />Administradora</span>
              </div>
              <p className={styles.sideNote}>Com amor, cada detalhe importa.</p>
            </aside>

            <div className={styles.content} id="dashboard">
              <header className={styles.topbar}>
                <div>
                  <h1>Dashboard</h1>
                  <p>Visao geral do seu negocio</p>
                </div>
                <div className={styles.topActions}>
                  <label className={styles.search}>
                    <span>Buscar</span>
                    <input type="search" placeholder="Buscar no sistema..." />
                  </label>
                  <a href="#operacoes">Bell</a>
                  <a href="#operacoes">Mail</a>
                  <Link href="/perfil">Perfil</Link>
                </div>
              </header>

              {message ? <p className={styles.message}>{message}</p> : null}

              <section className={styles.metrics} aria-label="Indicadores principais">
                <article>
                  <div>
                    <span>Vendas do mes</span>
                    <strong>{formatCurrency(summary.totalRevenue)}</strong>
                    <small>+18,6% em relacao ao mes anterior</small>
                  </div>
                  <b className={styles.iconPink}>$</b>
                </article>
                <article>
                  <div>
                    <span>Lucro estimado</span>
                    <strong>{formatCurrency(summary.totalProfit)}</strong>
                    <small>+15,3% em relacao ao mes anterior</small>
                  </div>
                  <b className={styles.iconLilac}>L</b>
                </article>
                <article>
                  <div>
                    <span>Pedidos</span>
                    <strong>{summary.totalSales}</strong>
                    <small>+22,1% em relacao ao mes anterior</small>
                  </div>
                  <b className={styles.iconGreen}>P</b>
                </article>
                <article>
                  <div>
                    <span>Ingredientes em baixa</span>
                    <strong>{lowIngredients.length}</strong>
                    <small className={styles.alertText}>Itens precisam de reposicao</small>
                  </div>
                  <b className={styles.iconCoral}>!</b>
                </article>
              </section>

              <section className={styles.charts} aria-label="Graficos">
                <article className={styles.chartCard}>
                  <div className={styles.cardHeader}>
                    <h2>Vendas dos ultimos 30 dias</h2>
                    <span>Ultimos 30 dias</span>
                  </div>
                  <svg className={styles.lineChart} viewBox="0 0 100 92" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" x2="100" y1="24" y2="24" />
                    <line x1="0" x2="100" y1="48" y2="48" />
                    <line x1="0" x2="100" y1="72" y2="72" />
                    <polygon points={areaPoints} />
                    <polyline points={linePoints} />
                  </svg>
                </article>

                <article className={styles.chartCard}>
                  <div className={styles.cardHeader}>
                    <h2>Custos x Lucro</h2>
                    <div className={styles.legend}><span>Custos</span><span>Lucro</span></div>
                  </div>
                  <div className={styles.barChart} aria-hidden="true">
                    {barValues.map((value, index) => (
                      <i key={`${value}-${index}`} style={{ height: `${value}%` }} className={index % 2 === 0 ? styles.costBar : styles.profitBar} />
                    ))}
                  </div>
                </article>
              </section>

              <section className={styles.tables} aria-label="Resumo operacional">
                <article className={styles.tableCard}>
                  <div className={styles.cardHeader}>
                    <h2>Vendas recentes</h2>
                    <a href="#operacoes">Ver todas</a>
                  </div>
                  <table>
                    <thead>
                      <tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {recentSales.length ? recentSales.map((sale, index) => (
                        <tr key={sale.id}>
                          <td>#{String(index + 10232).padStart(5, "0")}</td>
                          <td>{sale.customerName ?? "Cliente"}</td>
                          <td>{formatCurrency(sale.totalAmount)}</td>
                          <td>Concluido</td>
                        </tr>
                      )) : (
                        <tr><td>#10235</td><td>Juliana</td><td>R$ 158,90</td><td>Concluido</td></tr>
                      )}
                    </tbody>
                  </table>
                </article>

                <article className={styles.tableCard}>
                  <div className={styles.cardHeader}>
                    <h2>Ingredientes</h2>
                    <a href="#operacoes">Ver todas</a>
                  </div>
                  <table>
                    <thead>
                      <tr><th>Item</th><th>Estoque</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {(ingredients.length ? ingredients.slice(0, 4) : lowIngredients).map((ingredient) => (
                        <tr key={ingredient.id}>
                          <td>{ingredient.name}</td>
                          <td>{ingredient.availableQuantity} {ingredient.unit}</td>
                          <td>{toNumber(ingredient.availableQuantity) <= 1 ? "Baixo" : "Adequado"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>

                <article className={styles.tableCard}>
                  <div className={styles.cardHeader}>
                    <h2>Mais vendidos</h2>
                    <a href="#operacoes">Ver todas</a>
                  </div>
                  <table>
                    <thead>
                      <tr><th>Produto</th><th>Qtd</th><th>Preco</th></tr>
                    </thead>
                    <tbody>
                      {products.slice(0, 4).map((product, index) => (
                        <tr key={product.id}>
                          <td>{product.name}</td>
                          <td>{85 - index * 9}</td>
                          <td>{formatCurrency(product.promotionalPrice ?? product.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>
              </section>

              <section className={styles.stockAlert} aria-label="Itens com estoque baixo">
                <h2>Atencao: itens com estoque baixo</h2>
                <div>
                  {(lowIngredients.length ? lowIngredients : ingredients.slice(0, 6)).map((ingredient) => (
                    <span key={ingredient.id}>{ingredient.name}</span>
                  ))}
                </div>
              </section>

              <section className={styles.operations} id="operacoes" aria-label="Operacoes do painel">
                <div className={styles.sectionTitle}>
                  <h2>Operacoes rapidas</h2>
                  <p>Cadastros e ajustes do catalogo</p>
                </div>

                <div className={styles.grid}>
                  <form className={styles.panel} onSubmit={handleCategory}>
                    <h3>Nova categoria</h3>
                    <input name="name" placeholder="Nome" required />
                    <button type="submit">Salvar categoria</button>
                  </form>

                  <form className={styles.panel} onSubmit={handleProduct}>
                    <h3>Novo produto</h3>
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
                    <h3>Novo ingrediente</h3>
                    <input name="name" placeholder="Nome" required />
                    <input name="unit" placeholder="Unidade: kg, un..." required />
                    <input name="availableQuantity" type="number" step="0.001" placeholder="Quantidade" required />
                    <input name="unitCost" type="number" step="0.01" placeholder="Custo unitario" required />
                    <button type="submit">Salvar ingrediente</button>
                  </form>

                  <form className={styles.panel} onSubmit={handleSale}>
                    <h3>Registrar venda</h3>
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
                </div>

                <div className={styles.lists}>
                  <div className={styles.panel}>
                    <h3>Produtos</h3>
                    {products.map((product) => (
                      <p key={product.id}>
                        <span>{product.name}</span>
                        <button type="button" onClick={() => removeProduct(product.id)}>Desativar</button>
                      </p>
                    ))}
                  </div>
                  <div className={styles.panel}>
                    <h3>Ingredientes</h3>
                    {ingredients.map((ingredient) => (
                      <p key={ingredient.id}>
                        <span>{ingredient.name} ({ingredient.availableQuantity} {ingredient.unit})</span>
                        <button type="button" onClick={() => removeIngredient(ingredient.id)}>Excluir</button>
                      </p>
                    ))}
                  </div>
                  <div className={styles.panel}>
                    <h3>Vendas</h3>
                    {sales.map((sale) => (
                      <p key={sale.id}>
                        <span>{sale.customerName ?? "Cliente"} - {formatDate(sale.soldAt)} - {formatCurrency(sale.totalAmount)}</span>
                        <small>lucro {formatCurrency(sale.profit)}</small>
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
