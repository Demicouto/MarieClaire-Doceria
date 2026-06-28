"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatCurrency } from "@/lib/api";
import {
  getAdminSummary,
  listAdminIngredients,
  listAdminSales,
  type AdminIngredient,
  type AdminSale,
  type AdminSummary,
} from "@/services/admin";
import { getCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./admin.module.css";

const statusLabels: Record<AdminSale["status"], string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  DELIVERED: "Entregue",
  CANCELED: "Cancelado",
};

const initialSummary: AdminSummary = {
  totalSales: 0,
  totalRevenue: 0,
  totalCost: 0,
  totalProfit: 0,
  productsCount: 0,
  ingredientsCount: 0,
  customersCount: 0,
};

function toNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined) return 0;
  return Number(value) || 0;
}

function isSameDay(value: string, date: Date) {
  const target = new Date(value);
  return (
    target.getFullYear() === date.getFullYear() &&
    target.getMonth() === date.getMonth() &&
    target.getDate() === date.getDate()
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function stockThreshold(unit: string, minimumQuantity?: string | number) {
  const configuredMinimum = toNumber(minimumQuantity);
  if (configuredMinimum > 0) return configuredMinimum;

  const normalizedUnit = unit.toLowerCase();
  if (["un", "und", "unid", "unidade", "unidades"].includes(normalizedUnit)) {
    return 20;
  }

  return 5;
}

function formatQuantity(value: string | number, unit: string) {
  const quantity = toNumber(value);
  return `${new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: quantity % 1 === 0 ? 0 : 3,
  }).format(quantity)} ${unit}`;
}

export default function AdminPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [summary, setSummary] = useState<AdminSummary>(initialSummary);
  const [sales, setSales] = useState<AdminSale[]>([]);
  const [ingredients, setIngredients] = useState<AdminIngredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setMessage("");

      try {
        const profile = await getCurrentUser();
        if (!active) return;

        setUser(profile);

        if (!profile) {
          setMessage("Entre com uma conta administradora para acessar o painel.");
          return;
        }

        if (profile.role !== "ADMIN") {
          setMessage("Acesso restrito a administradores.");
          return;
        }

        const [summaryData, salesData, ingredientsData] = await Promise.all([
          getAdminSummary(),
          listAdminSales(),
          listAdminIngredients(),
        ]);

        if (!active) return;

        setSummary(summaryData);
        setSales(salesData);
        setIngredients(ingredientsData);
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "Não foi possível carregar o painel admin.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const dashboard = useMemo(() => {
    const today = new Date();
    const activeSales = sales.filter((sale) => sale.status !== "CANCELED");
    const salesToday = activeSales.filter((sale) => isSameDay(sale.soldAt, today));
    const pendingSales = sales.filter((sale) => sale.status === "PENDING");

    const topProducts = Array.from(
      activeSales
        .flatMap((sale) => sale.items)
        .reduce((productMap, item) => {
          const current = productMap.get(item.product.id) ?? {
            id: item.product.id,
            name: item.product.name,
            quantity: 0,
            revenue: 0,
          };

          current.quantity += item.quantity;
          current.revenue += toNumber(item.subtotal);
          productMap.set(item.product.id, current);
          return productMap;
        }, new Map<string, { id: string; name: string; quantity: number; revenue: number }>())
        .values()
    )
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 5);

    const lowStockIngredients = ingredients
      .filter(
        (ingredient) =>
          toNumber(ingredient.availableQuantity) <=
          stockThreshold(ingredient.unit, ingredient.minimumQuantity)
      )
      .sort((a, b) => toNumber(a.availableQuantity) - toNumber(b.availableQuantity))
      .slice(0, 6);

    return {
      todayOrders: salesToday.length,
      todayRevenue: salesToday.reduce((total, sale) => total + toNumber(sale.totalAmount), 0),
      pendingOrders: pendingSales.length,
      latestSales: sales.slice(0, 6),
      topProducts,
      lowStockIngredients,
    };
  }, [ingredients, sales]);

  const isAdmin = user?.role === "ADMIN";

  return (
    <main className={styles.adminPage}>
      <aside className={styles.sidebar} aria-label="Navegação admin">
        <Link className={styles.brand} href="/">
          <Image src="/figma/logo-main.svg" alt="Marie Claire" width={210} height={56} priority />
        </Link>

        <nav className={styles.sideNav}>
          <a href="#dashboard">Dashboard</a>
          <Link href="/admin/pedidos">Pedidos</Link>
          <Link href="/admin/produtos">Produtos</Link>
          <Link href="/admin/estoque">Estoque</Link>
          <Link href="/perfil">Perfil</Link>
          <Link href="/catalogo">Loja</Link>
        </nav>
      </aside>

      <section className={styles.content}>
        <header className={styles.topbar}>
          <div>
            <p>Painel admin</p>
            <h1>Dashboard</h1>
          </div>
          <div className={styles.userBox}>
            <span>{isAdmin ? "Admin" : "Conta"}</span>
            <strong>{user?.name || user?.email || "Marie Claire"}</strong>
          </div>
        </header>

        {message ? (
          <section className={styles.notice}>
            <h2>{isAdmin ? "Aviso do painel" : "Acesso ao painel"}</h2>
            <p>{message}</p>
            {!isAdmin ? <Link href="/auth/login">Entrar como admin</Link> : null}
          </section>
        ) : null}

        {loading ? (
          <section className={styles.loadingState}>
            <span />
            <p>Carregando indicadores...</p>
          </section>
        ) : null}

        {!loading && isAdmin ? (
          <>
            <section id="dashboard" className={styles.metricsGrid} aria-label="Indicadores principais">
              <article className={styles.metricCard}>
                <span>Pedidos do dia</span>
                <strong>{dashboard.todayOrders}</strong>
                <p>{dashboard.todayOrders === 1 ? "pedido ativo hoje" : "pedidos ativos hoje"}</p>
              </article>

              <article className={styles.metricCard}>
                <span>Vendas do dia</span>
                <strong>{formatCurrency(dashboard.todayRevenue)}</strong>
                <p>receita de pedidos nao cancelados</p>
              </article>

              <article className={styles.metricCard}>
                <span>Pedidos pendentes</span>
                <strong>{dashboard.pendingOrders}</strong>
                <p>aguardando confirmacao</p>
              </article>

              <article className={styles.metricCard}>
                <span>Receita total</span>
                <strong>{formatCurrency(summary.totalRevenue)}</strong>
                <p>{summary.totalSales} vendas registradas</p>
              </article>
            </section>

            <section className={styles.overviewStrip} aria-label="Resumo geral">
              <div>
                <span>Lucro total</span>
                <strong>{formatCurrency(summary.totalProfit)}</strong>
              </div>
              <div>
                <span>Produtos ativos</span>
                <strong>{summary.productsCount}</strong>
              </div>
              <div>
                <span>Ingredientes</span>
                <strong>{summary.ingredientsCount}</strong>
              </div>
              <div>
                <span>Clientes</span>
                <strong>{summary.customersCount}</strong>
              </div>
            </section>

            <div className={styles.dashboardGrid}>
              <section id="ultimas-vendas" className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Ultimas vendas</h2>
                    <p>Pedidos recentes registrados no sistema.</p>
                  </div>
                  <span>{sales.length} total</span>
                </div>

                {dashboard.latestSales.length ? (
                  <div className={styles.tableWrap}>
                    <table>
                      <thead>
                        <tr>
                          <th>Cliente</th>
                          <th>Data</th>
                          <th>Status</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.latestSales.map((sale) => (
                          <tr key={sale.id}>
                            <td>
                              <strong>{sale.customerName || "Cliente sem nome"}</strong>
                              <span>{sale.customerPhone || `#${sale.id.slice(0, 8)}`}</span>
                            </td>
                            <td>{formatDateTime(sale.soldAt)}</td>
                            <td>
                              <span className={`${styles.status} ${styles[`status${sale.status}`]}`}>
                                {statusLabels[sale.status]}
                              </span>
                            </td>
                            <td>{formatCurrency(sale.totalAmount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className={styles.emptyPanel}>Nenhuma venda registrada ainda.</div>
                )}
              </section>

              <section id="top-produtos" className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Top 5 produtos</h2>
                    <p>Ranking por quantidade vendida.</p>
                  </div>
                </div>

                {dashboard.topProducts.length ? (
                  <ol className={styles.productRank}>
                    {dashboard.topProducts.map((product, index) => (
                      <li key={product.id}>
                        <span>{index + 1}</span>
                        <div>
                          <strong>{product.name}</strong>
                          <p>{product.quantity} unidades vendidas</p>
                        </div>
                        <em>{formatCurrency(product.revenue)}</em>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className={styles.emptyPanel}>Sem produtos vendidos para ranquear.</div>
                )}
              </section>

              <section id="estoque-baixo" className={`${styles.panel} ${styles.stockPanel}`}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Estoque baixo</h2>
                    <p>Ingredientes perto do limite operacional.</p>
                  </div>
                </div>

                {dashboard.lowStockIngredients.length ? (
                  <div className={styles.stockList}>
                    {dashboard.lowStockIngredients.map((ingredient) => {
                      const quantity = toNumber(ingredient.availableQuantity);
                      const threshold = stockThreshold(ingredient.unit, ingredient.minimumQuantity);
                      const progress = Math.max(0, Math.min(100, (quantity / threshold) * 100));

                      return (
                        <article key={ingredient.id}>
                          <div>
                            <strong>{ingredient.name}</strong>
                            <span>{formatQuantity(ingredient.availableQuantity, ingredient.unit)}</span>
                          </div>
                          <div className={styles.stockBar} aria-hidden="true">
                            <span style={{ width: `${progress}%` }} />
                          </div>
                          <p>Custo unitário: {formatCurrency(ingredient.unitCost)}</p>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.emptyPanel}>Nenhum ingrediente em alerta.</div>
                )}
              </section>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
