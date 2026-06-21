"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { formatCurrency } from "@/lib/api";
import { listAdminSales, updateAdminSaleStatus, type AdminSale } from "@/services/admin";
import { getCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./pedidos.module.css";

type StatusFilter = "ALL" | AdminSale["status"];

const statusLabels: Record<AdminSale["status"], string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  DELIVERED: "Entregue",
  CANCELED: "Cancelado",
};

const filters: Array<{ label: string; value: StatusFilter }> = [
  { label: "Todos", value: "ALL" },
  { label: "Pendentes", value: "PENDING" },
  { label: "Confirmados", value: "CONFIRMED" },
  { label: "Entregues", value: "DELIVERED" },
  { label: "Cancelados", value: "CANCELED" },
];

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getItemsCount(order: AdminSale) {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

function customerLabel(order: AdminSale) {
  return order.customerName || "Cliente sem nome";
}

function buildCustomerWhatsappLink(phone: string | null | undefined) {
  const digits = phone?.replace(/\D/g, "") ?? "";

  if (digits.length < 10) {
    return "";
  }

  const whatsappNumber = digits.startsWith("55") ? digits : `55${digits}`;
  const message = encodeURIComponent("Seu pedido foi confirmado, aguarde novas instruções");
  return `https://wa.me/${whatsappNumber}?text=${message}`;
}

export default function AdminPedidosPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [orders, setOrders] = useState<AdminSale[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setMessage("");

      try {
        const profile = await getCurrentUser();
        if (!active) return;

        setUser(profile);

        if (!profile) {
          setMessage("Entre com uma conta administradora para acessar os pedidos.");
          return;
        }

        if (profile.role !== "ADMIN") {
          setMessage("Acesso restrito a administradores.");
          return;
        }

        const data = await listAdminSales();
        if (!active) return;

        setOrders(data);
        setSelectedId(data[0]?.id ?? "");
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "Nao foi possivel carregar os pedidos.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") return orders;
    return orders.filter((order) => order.status === filter);
  }, [filter, orders]);

  const selectedOrder = useMemo(() => {
    return orders.find((order) => order.id === selectedId) ?? filteredOrders[0] ?? null;
  }, [filteredOrders, orders, selectedId]);

  const customerWhatsappLink = useMemo(
    () => buildCustomerWhatsappLink(selectedOrder?.customerPhone),
    [selectedOrder?.customerPhone]
  );

  const counters = useMemo(() => {
    return orders.reduce(
      (current, order) => ({
        ...current,
        [order.status]: current[order.status] + 1,
      }),
      { ALL: orders.length, PENDING: 0, CONFIRMED: 0, DELIVERED: 0, CANCELED: 0 }
    );
  }, [orders]);

  async function updateStatus(order: AdminSale, status: AdminSale["status"]) {
    if (order.status === status) return;

    setUpdatingId(order.id);
    setMessage("");

    try {
      const updatedOrder = await updateAdminSaleStatus(order.id, status);
      setOrders((current) => current.map((item) => (item.id === updatedOrder.id ? updatedOrder : item)));
      setSelectedId(updatedOrder.id);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel atualizar o status do pedido.");
    } finally {
      setUpdatingId("");
    }
  }

  function handleStatusChange(order: AdminSale, event: ChangeEvent<HTMLSelectElement>) {
    void updateStatus(order, event.target.value as AdminSale["status"]);
  }

  const isAdmin = user?.role === "ADMIN";

  return (
    <main className={styles.page}>
      <aside className={styles.sidebar} aria-label="Navegacao admin">
        <Link className={styles.brand} href="/">
          <Image src="/figma/logo-main.svg" alt="Marie Claire" width={210} height={56} priority />
        </Link>

        <nav className={styles.sideNav}>
          <Link href="/admin">Dashboard</Link>
          <Link className={styles.activeNav} href="/admin/pedidos">Pedidos</Link>
          <Link href="/admin/produtos">Produtos</Link>
          <a href="/admin#estoque-baixo">Ingredientes</a>
          <Link href="/perfil">Perfil</Link>
          <Link href="/catalogo">Loja</Link>
        </nav>
      </aside>

      <section className={styles.content}>
        <header className={styles.topbar}>
          <div>
            <p>Painel admin</p>
            <h1>Controle de pedidos</h1>
          </div>
          <div className={styles.userBox}>
            <span>{isAdmin ? "Admin" : "Conta"}</span>
            <strong>{user?.name || user?.email || "Marie Claire"}</strong>
          </div>
        </header>

        {message ? (
          <section className={styles.notice}>
            <h2>{isAdmin ? "Aviso dos pedidos" : "Acesso ao painel"}</h2>
            <p>{message}</p>
            {!isAdmin ? <Link href="/auth/login">Entrar como admin</Link> : null}
          </section>
        ) : null}

        {loading ? (
          <section className={styles.loadingState}>
            <span />
            <p>Carregando pedidos...</p>
          </section>
        ) : null}

        {!loading && isAdmin ? (
          <>
            <section className={styles.summaryGrid} aria-label="Resumo de pedidos">
              <article>
                <span>Total</span>
                <strong>{counters.ALL}</strong>
              </article>
              <article>
                <span>Pendentes</span>
                <strong>{counters.PENDING}</strong>
              </article>
              <article>
                <span>Confirmados</span>
                <strong>{counters.CONFIRMED}</strong>
              </article>
              <article>
                <span>Cancelados</span>
                <strong>{counters.CANCELED}</strong>
              </article>
            </section>

            <section className={styles.filters} aria-label="Filtrar por status">
              {filters.map((item) => (
                <button
                  key={item.value}
                  className={filter === item.value ? styles.activeFilter : ""}
                  type="button"
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </section>

            <section className={styles.orderLayout}>
              <div className={styles.orderList}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Lista de pedidos</h2>
                    <p>{filteredOrders.length} pedidos encontrados no filtro atual.</p>
                  </div>
                </div>

                {filteredOrders.length ? (
                  <div className={styles.tableWrap}>
                    <table>
                      <thead>
                        <tr>
                          <th>Pedido</th>
                          <th>Cliente</th>
                          <th>Status</th>
                          <th>Total</th>
                          <th>Acoes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr
                            key={order.id}
                            className={selectedOrder?.id === order.id ? styles.selectedRow : ""}
                          >
                            <td>
                              <button type="button" onClick={() => setSelectedId(order.id)}>
                                #{order.id.slice(0, 8)}
                              </button>
                              <span>{formatDateTime(order.soldAt)}</span>
                            </td>
                            <td>
                              <strong>{customerLabel(order)}</strong>
                              <span>{order.customerPhone || "Telefone nao informado"}</span>
                            </td>
                            <td>
                              <span className={`${styles.status} ${styles[`status${order.status}`]}`}>
                                {statusLabels[order.status]}
                              </span>
                            </td>
                            <td>{formatCurrency(order.totalAmount)}</td>
                            <td>
                              <div className={styles.rowActions}>
                                <button
                                  type="button"
                                  disabled={updatingId === order.id || order.status === "CONFIRMED"}
                                  onClick={() => void updateStatus(order, "CONFIRMED")}
                                >
                                  Confirmar
                                </button>
                                <button
                                  className={styles.cancelButton}
                                  type="button"
                                  disabled={updatingId === order.id || order.status === "CANCELED"}
                                  onClick={() => void updateStatus(order, "CANCELED")}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className={styles.emptyPanel}>Nenhum pedido encontrado para este status.</div>
                )}
              </div>

              <aside className={styles.detailPanel}>
                {selectedOrder ? (
                  <>
                    <div className={styles.panelHeader}>
                      <div>
                        <h2>Detalhes do pedido</h2>
                        <p>#{selectedOrder.id.slice(0, 8)} - {formatDateTime(selectedOrder.soldAt)}</p>
                      </div>
                    </div>

                    <div className={styles.detailBlock}>
                      <span>Cliente</span>
                      <strong>{customerLabel(selectedOrder)}</strong>
                      <p>{selectedOrder.customerPhone || "Telefone nao informado"}</p>
                      {customerWhatsappLink ? (
                        <a
                          className={styles.whatsappLink}
                          href={customerWhatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Enviar confirmacao no WhatsApp
                        </a>
                      ) : (
                        <span className={styles.whatsappUnavailable}>WhatsApp indisponivel</span>
                      )}
                    </div>

                    <div className={styles.detailBlock}>
                      <span>Forma de pagamento</span>
                      <strong>A combinar pelo WhatsApp</strong>
                      <p>O checkout atual registra o pedido e finaliza o contato fora da loja.</p>
                    </div>

                    <label className={styles.statusControl}>
                      <span>Alterar status</span>
                      <select
                        value={selectedOrder.status}
                        disabled={updatingId === selectedOrder.id}
                        onChange={(event) => handleStatusChange(selectedOrder, event)}
                      >
                        <option value="PENDING">Pendente</option>
                        <option value="CONFIRMED">Confirmado</option>
                        <option value="DELIVERED">Entregue</option>
                        <option value="CANCELED">Cancelado</option>
                      </select>
                    </label>

                    <div className={styles.detailActions}>
                      <button
                        type="button"
                        disabled={updatingId === selectedOrder.id || selectedOrder.status === "CONFIRMED"}
                        onClick={() => void updateStatus(selectedOrder, "CONFIRMED")}
                      >
                        Confirmar pedido
                      </button>
                      <button
                        className={styles.cancelButton}
                        type="button"
                        disabled={updatingId === selectedOrder.id || selectedOrder.status === "CANCELED"}
                        onClick={() => void updateStatus(selectedOrder, "CANCELED")}
                      >
                        Cancelar pedido
                      </button>
                    </div>

                    <div className={styles.itemsList}>
                      <div>
                        <h3>Itens</h3>
                        <span>{getItemsCount(selectedOrder)} unidades</span>
                      </div>
                      {selectedOrder.items.map((item) => (
                        <article key={item.id}>
                          <div>
                            <strong>{item.product.name}</strong>
                            <p>{item.quantity} unidade{item.quantity === 1 ? "" : "s"}</p>
                          </div>
                          <span>{formatCurrency(item.subtotal)}</span>
                        </article>
                      ))}
                    </div>

                    <div className={styles.totalBox}>
                      <span>Total do pedido</span>
                      <strong>{formatCurrency(selectedOrder.totalAmount)}</strong>
                    </div>
                  </>
                ) : (
                  <div className={styles.emptyPanel}>Selecione um pedido para ver os detalhes.</div>
                )}
              </aside>
            </section>
          </>
        ) : null}
      </section>
    </main>
  );
}
