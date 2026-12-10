"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { openCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    const query = category ? `?category=${encodeURIComponent(category)}` : "";

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        if (!API_URL) {
          throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
        }

        const response = await fetch(`${API_URL}/products${query}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("No se pudo cargar el catálogo. Inténtalo de nuevo.");
        }

        const data: Product[] = await response.json();
        setProducts(data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name !== "AbortError") {
          setError(loadError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();
    return () => controller.abort();
  }, [category]);

  return (
    <>
      <SiteHeader activeCategory={category} onCategoryChange={setCategory} />
      <main>
        <section className="hero-section">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="eyebrow"><span className="status-dot" /> TECNOLOGÍA QUE TE ACOMPAÑA</span>
              <h1>Tu mundo, <span>siempre protegido.</span></h1>
              <p>
                Seguridad inteligente para cada camino y cada espacio.
                Tecnología confiable, ahora en Venezuela.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#catalog">Explorar productos <span aria-hidden="true">↗</span></a>
                <button className="button button-quiet" onClick={openCart}>Ver mi carrito</button>
              </div>
              <div className="hero-proof">
                <span>01</span> Tecnología seleccionada <i /> <span>02</span> Atención local
              </div>
            </div>
            <div className="hero-art" aria-label="Ilustración técnica de una cámara Zenti">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="hero-scan" />
              <div className="hero-camera">
                <div className="camera-lens"><span /></div>
                <div className="camera-screen"><span>REC</span><i /></div>
                <div className="camera-brand">ZENTI <b>ONE</b></div>
                <div className="camera-side"><i /><i /><i /></div>
              </div>
              <div className="floating-label label-top"><span className="status-dot" /> LIVE MONITORING</div>
              <div className="floating-label label-bottom">CAM 01 <b>●</b> 1080P</div>
              <div className="hero-index">ZT—01 / VZLA</div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>DISEÑADO PARA TU TRANQUILIDAD</span>
            <span>VEHÍCULO <i /> HOGAR <i /> AVENTURA</span>
          </div>
        </section>

        <section className="catalog-section section-wrap" id="catalog">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LA COLECCIÓN ZENTI</span>
              <h2>Seguridad en cada <span>detalle.</span></h2>
            </div>
            <p>Soluciones prácticas, conectadas y listas para acompañarte.</p>
          </div>

          <div className="catalog-toolbar">
            <div className="filter-list" aria-label="Filtrar por categoría">
              {[
                { label: "Todas", slug: "" },
                { label: "Dash Cams", slug: "dash-cams" },
                { label: "Gama Hogar", slug: "gama-hogar" },
                { label: "Cámaras Deportivas", slug: "deportivas" },
              ].map((item) => (
                <button
                  className={`filter-chip ${category === item.slug ? "selected" : ""}`}
                  key={item.slug || "all"}
                  onClick={() => setCategory(item.slug)}
                  aria-pressed={category === item.slug}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="catalog-count">{products.length.toString().padStart(2, "0")} PRODUCTOS</span>
          </div>

          {error && <div className="notice notice-error" role="alert">{error}</div>}
          {loading ? (
            <div className="catalog-loading" aria-live="polite">Cargando catálogo<span>...</span></div>
          ) : products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : !error ? (
            <div className="empty-state">Todavía no hay productos en esta categoría.</div>
          ) : null}
        </section>
      </main>
      <footer className="site-footer">
        <a className="brand-lockup" href="#"><span className="brand-mark">Z</span><span>ZENTI<small>VENEZUELA</small></span></a>
        <span>Tecnología para una vida más segura.</span>
        <span>© Zenti Venezuela</span>
      </footer>
    </>
  );
}
