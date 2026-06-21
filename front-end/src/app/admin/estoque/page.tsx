"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createAdminIngredient,
  createAdminStockMovement,
  listAdminIngredients,
  removeAdminIngredient,
  updateAdminIngredient,
  type AdminIngredient,
  type AdminIngredientInput,
} from "@/services/admin";
import { getCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./estoque.module.css";

type IngredientDraft = {
  name: string;
  unit: string;
  availableQuantity: string;
  minimumQuantity: string;
  unitCost: string;
  expiresAt: string;
};

type MovementDraft = {
  type: "ENTRY" | "EXIT";
  quantity: string;
  note: string;
  occurredAt: string;
};

const emptyIngredient: IngredientDraft = {
  name: "",
  unit: "kg",
  availableQuantity: "0",
  minimumQuantity: "0",
  unitCost: "0",
  expiresAt: "",
};

const emptyMovement: MovementDraft = {
  type: "ENTRY",
  quantity: "",
  note: "",
  occurredAt: "",
};

function numberValue(value: string | number | null | undefined) {
  return Number(value) || 0;
}

function formatQuantity(value: string | number, unit: string) {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 }).format(numberValue(value))} ${unit}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Sem validade";
  return new Intl.DateTimeFormat("pt-BR").format(new Date(value));
}

function dateInputValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

function expiryState(value: string | null | undefined) {
  if (!value) return "none";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(value);
  expiry.setHours(0, 0, 0, 0);
  const days = Math.ceil((expiry.getTime() - today.getTime()) / 86400000);
  if (days < 0) return "expired";
  if (days <= 7) return "soon";
  return "ok";
}

export default function AdminEstoquePage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [ingredients, setIngredients] = useState<AdminIngredient[]>([]);
  const [ingredientDraft, setIngredientDraft] = useState<IngredientDraft>(emptyIngredient);
  const [movementDraft, setMovementDraft] = useState<MovementDraft>(emptyMovement);
  const [editingId, setEditingId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const profile = await getCurrentUser();
        if (!active) return;
        setUser(profile);

        if (!profile) {
          setMessage("Entre com uma conta administradora para controlar o estoque.");
          return;
        }
        if (profile.role !== "ADMIN") {
          setMessage("Acesso restrito a administradores.");
          return;
        }

        const data = await listAdminIngredients();
        if (!active) return;
        setIngredients(data);
        setSelectedId(data[0]?.id ?? "");
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Nao foi possivel carregar o estoque.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPage();
    return () => {
      active = false;
    };
  }, []);

  const selectedIngredient = useMemo(
    () => ingredients.find((ingredient) => ingredient.id === selectedId) ?? ingredients[0] ?? null,
    [ingredients, selectedId]
  );

  const summary = useMemo(() => {
    const low = ingredients.filter(
      (item) => numberValue(item.availableQuantity) <= numberValue(item.minimumQuantity)
    ).length;
    const expiring = ingredients.filter((item) => ["soon", "expired"].includes(expiryState(item.expiresAt))).length;
    return { total: ingredients.length, low, expiring };
  }, [ingredients]);

  function editIngredient(item: AdminIngredient) {
    setEditingId(item.id);
    setIngredientDraft({
      name: item.name,
      unit: item.unit,
      availableQuantity: String(item.availableQuantity),
      minimumQuantity: String(item.minimumQuantity),
      unitCost: String(item.unitCost),
      expiresAt: dateInputValue(item.expiresAt),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetIngredientForm() {
    setEditingId("");
    setIngredientDraft(emptyIngredient);
  }

  function ingredientInput(): AdminIngredientInput {
    return {
      name: ingredientDraft.name.trim(),
      unit: ingredientDraft.unit.trim(),
      availableQuantity: numberValue(ingredientDraft.availableQuantity),
      minimumQuantity: numberValue(ingredientDraft.minimumQuantity),
      unitCost: numberValue(ingredientDraft.unitCost),
      expiresAt: ingredientDraft.expiresAt || null,
    };
  }

  async function saveIngredient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setSuccess("");

    try {
      const saved = editingId
        ? await updateAdminIngredient(editingId, ingredientInput())
        : await createAdminIngredient(ingredientInput());
      setIngredients((current) =>
        editingId
          ? current.map((item) => (item.id === saved.id ? { ...item, ...saved } : item))
          : [...current, saved].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSelectedId(saved.id);
      setSuccess(editingId ? "Item atualizado." : "Item cadastrado no estoque.");
      resetIngredientForm();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel salvar o item.");
    } finally {
      setSaving(false);
    }
  }

  async function saveMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedIngredient) return;
    setSaving(true);
    setMessage("");
    setSuccess("");

    try {
      const updated = await createAdminStockMovement(selectedIngredient.id, {
        type: movementDraft.type,
        quantity: numberValue(movementDraft.quantity),
        note: movementDraft.note.trim() || undefined,
        occurredAt: movementDraft.occurredAt || undefined,
      });
      setIngredients((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMovementDraft(emptyMovement);
      setSuccess(movementDraft.type === "ENTRY" ? "Entrada registrada." : "Saida registrada.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel registrar a movimentacao.");
    } finally {
      setSaving(false);
    }
  }

  async function removeIngredient(item: AdminIngredient) {
    if (!window.confirm(`Remover "${item.name}" do estoque?`)) return;
    try {
      await removeAdminIngredient(item.id);
      const remaining = ingredients.filter((current) => current.id !== item.id);
      setIngredients(remaining);
      setSelectedId(remaining[0]?.id ?? "");
      if (editingId === item.id) resetIngredientForm();
      setSuccess("Item removido.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel remover o item.");
    }
  }

  const isAdmin = user?.role === "ADMIN";

  return (
    <main className={styles.page}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/">
          <Image src="/figma/logo-main.svg" alt="Marie Claire" width={210} height={56} priority />
        </Link>
        <nav className={styles.sideNav}>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/pedidos">Pedidos</Link>
          <Link href="/admin/produtos">Produtos</Link>
          <Link className={styles.activeNav} href="/admin/estoque">Estoque</Link>
          <Link href="/perfil">Perfil</Link>
          <Link href="/catalogo">Loja</Link>
        </nav>
      </aside>

      <section className={styles.content}>
        <header className={styles.topbar}>
          <div><p>Painel admin</p><h1>Controle de estoque</h1></div>
          <div className={styles.userBox}><span>Admin</span><strong>{user?.name || user?.email || "Marie Claire"}</strong></div>
        </header>

        {message ? <div className={styles.notice} data-kind="error">{message}{!isAdmin ? <Link href="/auth/login">Entrar como admin</Link> : null}</div> : null}
        {success ? <div className={styles.notice} data-kind="success">{success}</div> : null}
        {loading ? <div className={styles.loading}>Carregando estoque...</div> : null}

        {!loading && isAdmin ? (
          <>
            <section className={styles.summary}>
              <article><span>Itens cadastrados</span><strong>{summary.total}</strong></article>
              <article><span>Estoque baixo</span><strong>{summary.low}</strong></article>
              <article><span>Validade em alerta</span><strong>{summary.expiring}</strong></article>
            </section>

            <section className={styles.workspace}>
              <form className={styles.formPanel} onSubmit={saveIngredient}>
                <header><div><h2>{editingId ? "Editar item" : "Novo item"}</h2><p>Ingredientes e materiais de producao.</p></div>{editingId ? <button type="button" onClick={resetIngredientForm}>Cancelar</button> : null}</header>
                <div className={styles.fields}>
                  <label><span>Nome</span><input required minLength={2} value={ingredientDraft.name} onChange={(e) => setIngredientDraft({ ...ingredientDraft, name: e.target.value })} /></label>
                  <label><span>Unidade</span><select value={ingredientDraft.unit} onChange={(e) => setIngredientDraft({ ...ingredientDraft, unit: e.target.value })}><option value="kg">kg</option><option value="g">g</option><option value="l">litro</option><option value="ml">ml</option><option value="un">unidade</option><option value="pct">pacote</option></select></label>
                  <label><span>Quantidade atual</span><input required min="0" step="0.001" type="number" value={ingredientDraft.availableQuantity} onChange={(e) => setIngredientDraft({ ...ingredientDraft, availableQuantity: e.target.value })} /></label>
                  <label><span>Estoque minimo</span><input required min="0" step="0.001" type="number" value={ingredientDraft.minimumQuantity} onChange={(e) => setIngredientDraft({ ...ingredientDraft, minimumQuantity: e.target.value })} /></label>
                  <label><span>Custo unitario</span><input required min="0" step="0.01" type="number" value={ingredientDraft.unitCost} onChange={(e) => setIngredientDraft({ ...ingredientDraft, unitCost: e.target.value })} /></label>
                  <label><span>Validade</span><input type="date" value={ingredientDraft.expiresAt} onChange={(e) => setIngredientDraft({ ...ingredientDraft, expiresAt: e.target.value })} /></label>
                </div>
                <button className={styles.primaryButton} disabled={saving}>{saving ? "Salvando..." : editingId ? "Salvar alteracoes" : "Cadastrar item"}</button>
              </form>

              <form className={styles.movementPanel} onSubmit={saveMovement}>
                <header><h2>Movimentar estoque</h2><p>{selectedIngredient ? `${selectedIngredient.name} - ${formatQuantity(selectedIngredient.availableQuantity, selectedIngredient.unit)}` : "Selecione um item"}</p></header>
                <label><span>Item</span><select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>{ingredients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                <div className={styles.segmented}>
                  <button className={movementDraft.type === "ENTRY" ? styles.selectedType : ""} type="button" onClick={() => setMovementDraft({ ...movementDraft, type: "ENTRY" })}>Entrada</button>
                  <button className={movementDraft.type === "EXIT" ? styles.selectedType : ""} type="button" onClick={() => setMovementDraft({ ...movementDraft, type: "EXIT" })}>Saida</button>
                </div>
                <label><span>Quantidade</span><input required min="0.001" step="0.001" type="number" value={movementDraft.quantity} onChange={(e) => setMovementDraft({ ...movementDraft, quantity: e.target.value })} /></label>
                <label><span>Data</span><input type="datetime-local" value={movementDraft.occurredAt} onChange={(e) => setMovementDraft({ ...movementDraft, occurredAt: e.target.value })} /></label>
                <label><span>Observacao</span><textarea value={movementDraft.note} onChange={(e) => setMovementDraft({ ...movementDraft, note: e.target.value })} placeholder="Compra, uso na producao, perda..." /></label>
                <button className={styles.primaryButton} disabled={saving || !selectedIngredient}>Registrar movimentacao</button>
              </form>
            </section>

            <section className={styles.stockPanel}>
              <header><h2>Itens em estoque</h2><p>Saldo, validade e movimentacoes recentes.</p></header>
              <div className={styles.stockGrid}>
                {ingredients.map((item) => {
                  const low = numberValue(item.availableQuantity) <= numberValue(item.minimumQuantity);
                  const expiry = expiryState(item.expiresAt);
                  return (
                    <article key={item.id} className={selectedId === item.id ? styles.selectedItem : ""} onClick={() => setSelectedId(item.id)}>
                      <div className={styles.itemHead}><div><h3>{item.name}</h3><span>{item.unit}</span></div><strong className={low ? styles.alert : ""}>{formatQuantity(item.availableQuantity, item.unit)}</strong></div>
                      <div className={styles.itemMeta}><span>Minimo: {formatQuantity(item.minimumQuantity, item.unit)}</span><span className={styles[expiry]}>Validade: {formatDate(item.expiresAt)}</span></div>
                      {low ? <p className={styles.warning}>Quantidade no limite ou abaixo do minimo.</p> : null}
                      <div className={styles.history}>
                        {(item.movements ?? []).slice(0, 4).map((movement) => (
                          <div key={movement.id}><span data-type={movement.type}>{movement.type === "ENTRY" ? "Entrada" : "Saida"}</span><strong>{formatQuantity(movement.quantity, item.unit)}</strong><small>{formatDate(movement.occurredAt)}</small></div>
                        ))}
                        {!item.movements?.length ? <p>Sem movimentacoes registradas.</p> : null}
                      </div>
                      <footer><button type="button" onClick={(e) => { e.stopPropagation(); editIngredient(item); }}>Editar</button><button type="button" onClick={(e) => { e.stopPropagation(); void removeIngredient(item); }}>Remover</button></footer>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        ) : null}
      </section>
    </main>
  );
}
