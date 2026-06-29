import Image from "next/image";
import Link from "next/link";
import styles from "./AdminSidebar.module.css";

export type AdminSidebarSection = "dashboard" | "pedidos" | "produtos" | "estoque";

const navItems: Array<{
  key: AdminSidebarSection | "perfil" | "loja";
  label: string;
  href: string;
}> = [
  { key: "dashboard", label: "Dashboard", href: "/admin" },
  { key: "pedidos", label: "Pedidos", href: "/admin/pedidos" },
  { key: "produtos", label: "Produtos", href: "/admin/produtos" },
  { key: "estoque", label: "Estoque", href: "/admin/estoque" },
  { key: "perfil", label: "Perfil", href: "/perfil" },
  { key: "loja", label: "Loja", href: "/catalogo" },
];

type AdminSidebarProps = {
  active: AdminSidebarSection;
};

export function AdminSidebar({ active }: AdminSidebarProps) {
  return (
    <aside className={styles.sidebar} aria-label="Navegacao admin">
      <Link className={styles.brand} href="/">
        <Image src="/figma/logo-main.svg" alt="Marie Claire" width={210} height={56} priority />
      </Link>

      <nav className={styles.sideNav}>
        {navItems.map((item) => {
          const isActive = item.key === active;

          return (
            <Link
              key={item.key}
              className={isActive ? styles.activeNav : undefined}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
