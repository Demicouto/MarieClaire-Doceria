"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiRequest, formatCurrency, type ApiCategory } from "@/lib/api";
import {
  createAdminProduct,
  listAdminProducts,
  removeAdminProduct,
  updateAdminProduct,
  type AdminProduct,
  type AdminProductInput,
} from "@/services/admin";
import { getCurrentUser, type StoredUser } from "@/store/authStore";
import styles from "./produtos.module.css";

type ProductDraft = {
  name: string;
  description: string;
  price: string;
  costPrice: string;
  imageUrl: string;
  categoryId: string;
  available: boolean;
};

const emptyDraft: ProductDraft = {
  name: "",
  description: "",
  price: "",
  costPrice: "",
  imageUrl: "",
  categoryId: "",
  available: true,
};

function toDraft(product: AdminProduct): ProductDraft {
  return {
    name: product.name,
    description: product.description ?? "",
    price: String(product.price),
    costPrice: String(product.costPrice ?? 0),
    imageUrl: product.imageUrl ?? "",
    categoryId: product.category?.id ?? "",
    available: product.active && product.stockStatus !== "UNAVAILABLE",
  };
}

function productIsAvailable(product: AdminProduct) {
  return product.active && product.stockStatus !== "UNAVAILABLE";
}

export default function AdminProdutosPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      setMessage("");

      try {
        const profile = await getCurrentUser();
        if (!active) return;
        setUser(profile);

        if (!profile) {
          setMessage("Entre com uma conta administradora para gerenciar produtos.");
          return;
        }

        if (profile.role !== "ADMIN") {
          setMessage("Acesso restrito a administradores.");
          return;
        }

        const [productData, categoryData] = await Promise.all([
          listAdminProducts(),
          apiRequest<ApiCategory[]>("/categories"),
        ]);

        if (!active) return;
        setProducts(productData);
        setCategories(categoryData);
        setDraft((current) => ({
          ...current,
          categoryId: categoryData[0]?.id ?? "",
        }));
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "Nao foi possivel carregar os produtos.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPage();

    return () => {
      active = false;
    };
  }, []);

  const allowedCategories = useMemo(() => {
    const requested = categories.filter((category) =>
      ["brownie", "cookie"].some((type) => category.slug.toLowerCase().includes(type))
    );
    return requested.length ? requested : categories;
  }, [categories]);

  const counts = useMemo(
    () => ({
      total: products.length,
      available: products.filter(productIsAvailable).length,
      unavailable: products.filter((product) => !productIsAvailable(product)).length,
    }),
    [products]
  );

  function updateDraft(field: keyof ProductDraft, value: string | boolean) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
    setSuccess("");
  }

  function startEditing(product: AdminProduct) {
    setEditingId(product.id);
    setDraft(toDraft(product));
    setMessage("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId("");
    setDraft({
      ...emptyDraft,
      categoryId: allowedCategories[0]?.id ?? "",
    });
  }

  function buildInput(): AdminProductInput {
    return {
      name: draft.name.trim(),
      description: draft.description.trim() || undefined,
      price: Number(draft.price),
      costPrice: Number(draft.costPrice),
      imageUrl: draft.imageUrl.trim() || undefined,
      categoryId: draft.categoryId,
      active: draft.available,
      stockStatus: draft.available ? "AVAILABLE" : "UNAVAILABLE",
    };
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess("");

    if (!draft.categoryId) {
      setMessage("Selecione uma categoria para o produto.");
      return;
    }

    if (!Number.isFinite(Number(draft.price)) || Number(draft.price) < 0) {
      setMessage("Informe um preco valido.");
      return;
    }

    if (!Number.isFinite(Number(draft.costPrice)) || Number(draft.costPrice) < 0) {
      setMessage("Informe um custo unitario valido.");
      return;
    }

    setSaving(true);

    try {
      const input = buildInput();
      const saved = editingId
        ? await updateAdminProduct(editingId, input)
        : await createAdminProduct(input);

      setProducts((current) =>
        editingId
          ? current.map((product) => (product.id === saved.id ? saved : product))
          : [saved, ...current]
      );
      setSuccess(editingId ? "Produto atualizado com sucesso." : "Produto cadastrado no catalogo.");
      resetForm();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel salvar o produto.");
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(product: AdminProduct) {
    const confirmed = window.confirm(`Remover "${product.name}" do catalogo?`);
    if (!confirmed) return;

    setMessage("");
    setSuccess("");

    try {
      await removeAdminProduct(product.id);
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, active: false, stockStatus: "UNAVAILABLE" as const }
            : item
        )
      );
      if (editingId === product.id) resetForm();
      setSuccess("Produto removido do catalogo.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nao foi possivel remover o produto.");
    }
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
          <Link href="/admin/pedidos">Pedidos</Link>
          <Link className={styles.activeNav} href="/admin/produtos">Produtos</Link>
          <Link href="/admin/estoque">Estoque</Link>
          <Link href="/perfil">Perfil</Link>
          <Link href="/catalogo">Loja</Link>
        </nav>
      </aside>

      <section className={styles.content}>
        <header className={styles.topbar}>
          <div>
            <p>Painel admin</p>
            <h1>Gerenciamento de produtos</h1>
          </div>
          <div className={styles.userBox}>
            <span>{isAdmin ? "Admin" : "Conta"}</span>
            <strong>{user?.name || user?.email || "Marie Claire"}</strong>
          </div>
        </header>

        {message ? (
          <section className={styles.notice} data-type="error">
            <p>{message}</p>
            {!isAdmin ? <Link href="/auth/login">Entrar como admin</Link> : null}
          </section>
        ) : null}
        {success ? <section className={styles.notice} data-type="success"><p>{success}</p></section> : null}

        {loading ? <div className={styles.loading}>Carregando produtos...</div> : null}

        {!loading && isAdmin ? (
          <>
            <section className={styles.summaryGrid}>
              <article><span>Total</span><strong>{counts.total}</strong></article>
              <article><span>Disponiveis</span><strong>{counts.available}</strong></article>
              <article><span>Indisponiveis</span><strong>{counts.unavailable}</strong></article>
            </section>

            <section className={styles.workspace}>
              <form className={styles.formPanel} onSubmit={saveProduct}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>{editingId ? "Editar produto" : "Novo produto"}</h2>
                    <p>Os dados salvos aparecem no catalogo da loja.</p>
                  </div>
                  {editingId ? <button type="button" onClick={resetForm}>Cancelar edicao</button> : null}
                </div>

                <div
                  className={styles.imagePreview}
                  style={draft.imageUrl ? { backgroundImage: `url("${draft.imageUrl.replace(/"/g, "%22")}")` } : undefined}
                  aria-label={draft.imageUrl ? "Previa da imagem do produto" : "Produto sem imagem"}
                >
                  {!draft.imageUrl ? <span>Sem imagem</span> : null}
                </div>

                <div className={styles.fields}>
                  <label>
                    <span>Nome</span>
                    <input
                      required
                      minLength={2}
                      maxLength={120}
                      value={draft.name}
                      onChange={(event) => updateDraft("name", event.target.value)}
                      placeholder="Ex.: Brownie com brigadeiro"
                    />
                  </label>

                  <label>
                    <span>Preco</span>
                    <input
                      required
                      min="0"
                      step="0.01"
                      type="number"
                      value={draft.price}
                      onChange={(event) => updateDraft("price", event.target.value)}
                      placeholder="0,00"
                    />
                  </label>

                  <label>
                    <span>Custo unitario</span>
                    <input
                      required
                      min="0"
                      step="0.01"
                      type="number"
                      value={draft.costPrice}
                      onChange={(event) => updateDraft("costPrice", event.target.value)}
                      placeholder="0,00"
                    />
                  </label>

                  <label className={styles.fullField}>
                    <span>Descricao</span>
                    <textarea
                      maxLength={1000}
                      value={draft.description}
                      onChange={(event) => updateDraft("description", event.target.value)}
                      placeholder="Descreva sabor, recheio e principais caracteristicas."
                    />
                  </label>

                  <label className={styles.fullField}>
                    <span>Imagem</span>
                    <input
                      value={draft.imageUrl}
                      onChange={(event) => updateDraft("imageUrl", event.target.value)}
                      placeholder="/figma/catalogo/produto.png ou https://..."
                    />
                  </label>

                  <label>
                    <span>Categoria</span>
                    <select
                      required
                      value={draft.categoryId}
                      onChange={(event) => updateDraft("categoryId", event.target.value)}
                    >
                      <option value="">Selecione</option>
                      {allowedCategories.map((category) => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.availability}>
                    <input
                      type="checkbox"
                      checked={draft.available}
                      onChange={(event) => updateDraft("available", event.target.checked)}
                    />
                    <span>Produto disponivel no catalogo</span>
                  </label>
                </div>

                <button className={styles.saveButton} type="submit" disabled={saving}>
                  {saving ? "Salvando..." : editingId ? "Salvar alteracoes" : "Cadastrar produto"}
                </button>
              </form>

              <section className={styles.listPanel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Produtos cadastrados</h2>
                    <p>Edite, desative ou reative itens do catalogo.</p>
                  </div>
                </div>

                <div className={styles.productList}>
                  {products.map((product) => (
                    <article key={product.id}>
                      <div
                        className={styles.productImage}
                        style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl.replace(/"/g, "%22")}")` } : undefined}
                      />
                      <div className={styles.productInfo}>
                        <div>
                          <span className={productIsAvailable(product) ? styles.available : styles.unavailable}>
                            {productIsAvailable(product) ? "Disponivel" : "Indisponivel"}
                          </span>
                          <span>{product.category?.name || "Sem categoria"}</span>
                        </div>
                        <h3>{product.name}</h3>
                        <p>{product.description || "Sem descricao."}</p>
                        <strong>{formatCurrency(product.price)}</strong>
                        <small>Custo unitario: {formatCurrency(product.costPrice ?? 0)}</small>
                      </div>
                      <div className={styles.productActions}>
                        <button type="button" onClick={() => startEditing(product)}>Editar</button>
                        <button type="button" onClick={() => void removeProduct(product)}>Remover</button>
                      </div>
                    </article>
                  ))}
                  {!products.length ? <div className={styles.empty}>Nenhum produto cadastrado.</div> : null}
                </div>
              </section>
            </section>
          </>
        ) : null}
      </section>
    </main>
  );
}
