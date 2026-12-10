"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

const categories = [
  { label: "Todas", slug: "" },
  { label: "Dash Cams", slug: "dash-cams" },
  { label: "Gama Hogar", slug: "gama-hogar" },
  { label: "Deportivas", slug: "deportivas" },
];

type SiteHeaderProps = {
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
};

export function SiteHeader({ activeCategory, onCategoryChange }: SiteHeaderProps) {
  const { itemCount, openCart } = useCart();

  return (
    <header className="site-header">
      <Link className="brand-lockup" href="/" aria-label="Zenti Venezuela, inicio">
        <span className="brand-mark">Z</span>
        <span>ZENTI<small>VENEZUELA</small></span>
      </Link>
      <nav className="header-links" aria-label="Navegación principal">
        {categories.map((category) => onCategoryChange ? (
          <button
            className={activeCategory === category.slug ? "active" : ""}
            key={category.slug || "all"}
            onClick={() => onCategoryChange(category.slug)}
          >
            {category.label}
          </button>
        ) : (
          <Link href="/#catalog" key={category.slug || "all"}>{category.label}</Link>
        ))}
        <span className="nav-divider" />
        <Link className="header-admin" href="/admin/login">Admin</Link>
      </nav>
      <div className="header-actions">
        <button className="cart-button" onClick={openCart} aria-label={`Abrir carrito, ${itemCount} productos`}>
          Carrito <span className="cart-count">{itemCount}</span>
        </button>
      </div>
    </header>
  );
}
