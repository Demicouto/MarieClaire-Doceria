import Image from "next/image";
import Link from "next/link";

const navItems = [
  { label: "Produtos", href: "/catalogo" },
  { label: "Catalogo", href: "/catalogo" },
  { label: "Encomendas", href: "/contato" },
  { label: "Nossa Historia", href: "/nossahistoria" },
];

export default function Header() {
  return (
    <>
      <section className="announcement">
        <p>ENCOMENDA COMBINADA - PARA COMPRAS EFETUADAS ATE AS 18HS. DISPONIVEL AS SEGUNDAS E TERCAS</p>
      </section>

      <header className="siteHeader">
        <div className="headerTop">
          <Link className="logoLink" href="/">
            <Image src="/figma/logo-main.svg" alt="Marie Claire" width={386} height={102} />
          </Link>

          <form className="searchWrap" action="/catalogo">
            <Image src="/figma/search-icon.svg" alt="" aria-hidden="true" width={24} height={24} />
            <input name="search" type="search" placeholder="O QUE VOCE ESTA PROCURANDO?" />
          </form>

          <div className="headerActions">
            <Link href="/perfil" aria-label="Conta">
              <Image src="/figma/icon-user.svg" alt="" aria-hidden="true" width={40} height={40} />
            </Link>
            <Link href="/carrinho" aria-label="Carrinho">
              <Image src="/figma/icon-bag.svg" alt="" aria-hidden="true" width={40} height={40} />
            </Link>
            <a href="https://wa.me/5581997551188" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <Image src="/figma/icon-whatsapp.svg" alt="" aria-hidden="true" width={46} height={44} />
            </a>
          </div>
        </div>

        <nav className="primaryNav" aria-label="Principal">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
