"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import styles from "./perfil.module.css";

type StoredUser = {
  email: string;
  name?: string | null;
  role: "CUSTOMER" | "ADMIN";
};

export default function PerfilPage() {
  const [user, setUser] = useState<StoredUser | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("marieclaire.user");
    return stored ? (JSON.parse(stored) as StoredUser) : null;
  });

  function logout() {
    localStorage.removeItem("marieclaire.user");
    localStorage.removeItem("marieclaire.token");
    setUser(null);
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.panel}>
          <h1>Minha conta</h1>
          {user ? (
            <>
              <p>{user.name || user.email}</p>
              <p>{user.role === "ADMIN" ? "Administradora" : "Cliente"}</p>
              {user.role === "ADMIN" ? <Link href="/admin">Acessar painel admin</Link> : null}
              <button type="button" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <p>Entre para acompanhar seus dados e acessar o painel administrativo.</p>
              <Link href="/Auth/login">Entrar</Link>
            </>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
