"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { setStoredUser } from "@/store/authStore";
import styles from "../auth.module.css";

export default function CadastroPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"error" | "success">("error");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
          confirmPassword: formData.get("confirmPassword"),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Não foi possível cadastrar.");
      }

      localStorage.setItem("marieclaire.token", data.token);
      setStoredUser(data.user);
      setStatus("success");
      setMessage("Cadastro realizado com sucesso.");
      router.push("/");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Não foi possível cadastrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.authPage}>
      <Link href="/" className={styles.logoLink}>
        <Image src="/figma/logo-main.svg" alt="Marie Claire" width={715} height={248} priority />
      </Link>

      <section className={styles.content}>
        <aside className={styles.marketing}>
          <h1>
            Seu brownie
            <br />
            favorito te espera.
          </h1>
          <p>Entre para acompanhar seus pedidos,</p>
          <p>favoritos e novidades fresquinhas.</p>
          <Image
            src="/figma/auth/cadastro-brownie.svg"
            alt=""
            aria-hidden="true"
            className={styles.brownie}
            width={469}
            height={185}
          />
        </aside>

        <section className={styles.card}>
          <div className={styles.formWrap}>
            <h2 className={styles.title}>Seja bem-vindo!</h2>

            <form className={styles.fields} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="cadastro-email">E-mail</label>
                <input id="cadastro-email" name="email" type="email" placeholder="Insira seu e-mail" required />
              </div>

              <div className={styles.field}>
                <label htmlFor="cadastro-password">Senha</label>
                <input
                  id="cadastro-password"
                  name="password"
                  type="password"
                  placeholder="Insira sua senha"
                  minLength={8}
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="cadastro-confirm">Confirmar senha</label>
                <input
                  id="cadastro-confirm"
                  name="confirmPassword"
                  type="password"
                  placeholder="Insira novamente sua senha"
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" className={styles.submit} disabled={loading}>
                {loading ? "Cadastrando..." : "Cadastre-se"}
              </button>
            </form>
            {message ? (
              <p className={styles.feedback} data-status={status}>
                {message}
              </p>
            ) : null}

            <p className={styles.switchLine}>
              <span>Já possui uma conta?</span>
              <Link href="/auth/login" className={styles.switchLink}>
                Entre
              </Link>
            </p>
          </div>
        </section>
      </section>

      <p className={styles.copyright}>&copy; 2026 Marie Claire</p>
    </main>
  );
}
