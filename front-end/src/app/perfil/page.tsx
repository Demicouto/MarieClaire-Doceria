"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { formatCurrency, formatDate } from "@/lib/api";
import { listMyOrders, orderStatusLabel, type OrderHistoryItem } from "@/services/orders";
import { clearSession, getCurrentUser, setStoredUser, updateCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./perfil.module.css";

type ProfileDraft = {
  name: string;
  email: string;
  phone: string;
  notes: string;
};

const defaultDraft: ProfileDraft = {
  name: "",
  email: "",
  phone: "",
  notes: "",
};

function getProfileDraft(user: StoredUser | null): ProfileDraft {
  if (!user) return defaultDraft;
  return {
    ...defaultDraft,
    name: user.name ?? "",
    phone: user.phone ?? "",
    notes: user.notes ?? "",
    email: user.email,
  };
}

export default function PerfilPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [draft, setDraft] = useState<ProfileDraft>(defaultDraft);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [ordersMessage, setOrdersMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getCurrentUser();
        if (!profile) return;
        setUser(profile);
        setDraft(getProfileDraft(profile));
      } catch {
        setMessage("Não foi possível sincronizar o perfil agora.");
      } finally {
        setProfileReady(true);
      }
    }

    void loadProfile();
  }, []);

  useEffect(() => {
    async function loadOrders() {
      if (!user) return;

      try {
        setOrders(await listMyOrders());
      } catch {
        setOrdersMessage("Não foi possível carregar o histórico agora.");
      }
    }

    void loadOrders();
  }, [user]);

  function logout() {
    clearSession();
    setUser(null);
    setOrders([]);
  }

  function updateDraft(field: keyof ProfileDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage("");

    try {
      const updatedUser = await updateCurrentUser({
        name: draft.name || null,
        phone: draft.phone || null,
        notes: draft.notes || null,
      });

      const updatedDraft = getProfileDraft(updatedUser);
      setUser(updatedUser);
      setDraft(updatedDraft);
      setMessage("Perfil atualizado com sucesso.");
    } catch (error) {
      const updatedUser = { ...user, name: draft.name || null };
      setStoredUser(updatedUser);
      setUser(updatedUser);
      setMessage(error instanceof Error ? error.message : "Perfil salvo localmente. Tente sincronizar depois.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div>
            <span>Minha conta</span>
            <h1>Seu perfil Marie Claire</h1>
            <p>Atualize seus dados para agilizar encomendas e identificar seus pedidos.</p>
          </div>
        </section>

        <section className={styles.layout}>
          {user ? (
            <>
              <aside className={styles.summary}>
                <div className={styles.accountIntro}>
                  <div>
                    <span>{user.role === "ADMIN" ? "Administradora" : "Cliente"}</span>
                    <h2>Olá, {draft.name || "cliente Marie Claire"}</h2>
                    <p>{user.email}</p>
                  </div>

                  <div className={styles.actions}>
                    {user.role === "ADMIN" ? <Link href="/admin">Painel admin</Link> : null}
                    <button type="button" onClick={logout}>
                      Sair
                    </button>
                  </div>
                </div>

                <div className={styles.profileHighlights}>
                  <div>
                    <span>Telefone</span>
                    <strong>{draft.phone || "Não informado"}</strong>
                  </div>
                </div>
              </aside>

              <form className={styles.formCard} onSubmit={saveProfile}>
                <div className={styles.cardHead}>
                  <div>
                    <h2>Dados pessoais</h2>
                    <p>Essas informações ajudam na identificação dos pedidos.</p>
                  </div>
                  <button type="submit" disabled={loading}>
                    {loading ? "Salvando..." : "Salvar alterações"}
                  </button>
                </div>

                {message ? <p className={styles.feedback}>{message}</p> : null}

                <div className={styles.fields}>
                  <label>
                    <span>Nome completo</span>
                    <input
                      value={draft.name}
                      onChange={(event) => updateDraft("name", event.target.value)}
                      placeholder="Seu nome"
                    />
                  </label>

                  <label>
                    <span>E-mail</span>
                    <input value={draft.email} type="email" disabled />
                  </label>

                  <label>
                    <span>Telefone</span>
                    <input
                      value={draft.phone}
                      onChange={(event) => updateDraft("phone", event.target.value)}
                      placeholder="(81) 99999-9999"
                    />
                  </label>

                  <label className={styles.full}>
                    <span>Observações para encomendas</span>
                    <textarea
                      value={draft.notes}
                      onChange={(event) => updateDraft("notes", event.target.value)}
                      placeholder="Ex.: alergias, melhor horario para contato, preferencias..."
                    />
                  </label>
                </div>
              </form>

              <section className={styles.ordersCard}>
                <div className={styles.cardHead}>
                  <div>
                    <h2>Histórico de pedidos</h2>
                    <p>Acompanhe suas encomendas recentes e os detalhes de cada compra.</p>
                  </div>
                  <Link href="/catalogo">Fazer pedido</Link>
                </div>

                {ordersMessage ? <p className={styles.feedback}>{ordersMessage}</p> : null}

                {orders.length ? (
                  <div className={styles.orderList}>
                    {orders.map((order) => (
                      <article key={order.id}>
                        <span>#{order.id.slice(0, 8)}</span>
                        <strong>{formatCurrency(order.totalAmount)}</strong>
                        <p>{formatDate(order.soldAt)}</p>
                        <small>{orderStatusLabel(order.status)}</small>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className={styles.ordersEmpty}>
                    <h3>Nenhum pedido vinculado a esta conta</h3>
                    <p>
                      Quando suas encomendas forem associadas ao seu login, elas aparecem aqui com status,
                      data e valor.
                    </p>
                  </div>
                )}
              </section>
            </>
          ) : !profileReady ? (
            <section className={styles.emptyState}>
              <span>MC</span>
              <h2>Carregando perfil</h2>
              <p>Estamos sincronizando seus dados para exibir sua conta.</p>
            </section>
          ) : (
            <section className={styles.emptyState}>
              <span>MC</span>
              <h2>Entre para acessar seu perfil</h2>
              <p>Depois do login, seus dados e preferencias aparecem aqui para facilitar suas proximas encomendas.</p>
              <Link href="/auth/login">Entrar na conta</Link>
            </section>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
