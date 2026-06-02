"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { formatCurrency, formatDate } from "@/lib/api";
import { listMyOrders, orderStatusLabel, type OrderHistoryItem } from "@/services/orders";
import { clearSession, getCurrentUser, getStoredUser, setStoredUser, updateCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./perfil.module.css";

type ProfileDraft = {
  name: string;
  email: string;
  phone: string;
  birthday: string;
  favorite: string;
  notes: string;
  newsletter: boolean;
  whatsapp: boolean;
};

const defaultDraft: ProfileDraft = {
  name: "",
  email: "",
  phone: "",
  birthday: "",
  favorite: "",
  notes: "",
  newsletter: true,
  whatsapp: false,
};

function normalizeDate(value: string | null | undefined) {
  if (!value) return "";
  return value.slice(0, 10);
}

function getProfileDraft(user: StoredUser | null): ProfileDraft {
  if (!user) return defaultDraft;
  return {
    ...defaultDraft,
    name: user.name ?? "",
    phone: user.phone ?? "",
    birthday: normalizeDate(user.birthday),
    favorite: user.favorite ?? "",
    notes: user.notes ?? "",
    newsletter: user.newsletter ?? true,
    whatsapp: user.whatsapp ?? false,
    email: user.email,
  };
}

export default function PerfilPage() {
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUser());
  const [draft, setDraft] = useState<ProfileDraft>(() => getProfileDraft(getStoredUser()));
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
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
        setMessage("Nao foi possivel sincronizar o perfil agora.");
      }
    }

    void loadProfile();
  }, []);

  useEffect(() => {
    async function loadOrders() {
      if (!getStoredUser()) return;

      try {
        setOrders(await listMyOrders());
      } catch {
        setOrdersMessage("Nao foi possivel carregar o historico agora.");
      }
    }

    void loadOrders();
  }, []);

  function logout() {
    clearSession();
    setUser(null);
  }

  function updateDraft(field: keyof ProfileDraft, value: string | boolean) {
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
        birthday: draft.birthday || null,
        favorite: draft.favorite || null,
        notes: draft.notes || null,
        newsletter: draft.newsletter,
        whatsapp: draft.whatsapp,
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
            <p>Atualize seus dados para agilizar encomendas e receber novidades do jeito certo.</p>
          </div>
        </section>

        <section className={styles.layout}>
          {user ? (
            <>
              <aside className={styles.summary}>
                <div className={styles.accountIntro}>
                  <div>
                    <span>{user.role === "ADMIN" ? "Administradora" : "Cliente"}</span>
                    <h2>Ola, {draft.name || "cliente Marie Claire"}</h2>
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
                    <strong>{draft.phone || "Nao informado"}</strong>
                  </div>
                  <div>
                    <span>Favorito</span>
                    <strong>{draft.favorite || "Ainda nao escolhido"}</strong>
                  </div>
                  <div>
                    <span>Contato</span>
                    <strong>{draft.whatsapp ? "WhatsApp" : draft.newsletter ? "Email" : "Nao definido"}</strong>
                  </div>
                </div>
              </aside>

              <form className={styles.formCard} onSubmit={saveProfile}>
                <div className={styles.cardHead}>
                  <div>
                    <h2>Dados pessoais</h2>
                    <p>Essas informacoes ajudam na identificacao dos pedidos.</p>
                  </div>
                  <button type="submit" disabled={loading}>
                    {loading ? "Salvando..." : "Salvar alteracoes"}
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
                    <span>Email</span>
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

                  <label>
                    <span>Aniversario</span>
                    <input
                      value={draft.birthday}
                      onChange={(event) => updateDraft("birthday", event.target.value)}
                      type="date"
                    />
                  </label>

                  <label>
                    <span>Produto favorito</span>
                    <select value={draft.favorite} onChange={(event) => updateDraft("favorite", event.target.value)}>
                      <option value="">Escolha uma opcao</option>
                      <option value="brownie">Brownie</option>
                      <option value="cookie">Cookie</option>
                      <option value="brigadeiro">Brigadeiro</option>
                      <option value="cupcake">Cupcake</option>
                    </select>
                  </label>

                  <label className={styles.full}>
                    <span>Observacoes para encomendas</span>
                    <textarea
                      value={draft.notes}
                      onChange={(event) => updateDraft("notes", event.target.value)}
                      placeholder="Ex.: alergias, melhor horario para contato, preferencias..."
                    />
                  </label>
                </div>

                <div className={styles.preferences}>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.newsletter}
                      onChange={(event) => updateDraft("newsletter", event.target.checked)}
                    />
                    <span>Receber novidades e lancamentos por email</span>
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      checked={draft.whatsapp}
                      onChange={(event) => updateDraft("whatsapp", event.target.checked)}
                    />
                    <span>Receber avisos de encomenda pelo WhatsApp</span>
                  </label>
                </div>
              </form>

              <section className={styles.ordersCard}>
                <div className={styles.cardHead}>
                  <div>
                    <h2>Historico de pedidos</h2>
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
