"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { useCart } from "@/context/CartContext";
import { formatSpec, formatUsd, productImage, type Product } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function ProductDetailContent() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem, openCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      try {
        if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
        const response = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`, {
          signal: controller.signal,
        });
        if (response.status === 404) throw new Error("No encontramos este producto.");
        if (!response.ok) throw new Error("No se pudo cargar el producto.");
        const data: Product = await response.json();
        setProduct(data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name !== "AbortError") {
          setError(loadError.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [slug]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        <div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><Link href="/#catalog">Catálogo</Link><span>/</span><span>{product?.name ?? "Producto"}</span></div>
        {loading ? <div className="catalog-loading">Cargando producto<span>...</span></div> : null}
        {error ? <div className="notice notice-error" role="alert">{error}</div> : null}
        {product && (
          <section className="detail-grid">
            <div className="detail-visual">
              <Image src={productImage(product)} alt={product.name} fill sizes="(max-width: 700px) 90vw, 50vw" priority />
            </div>
            <div className="detail-copy">
              <span className="eyebrow">{product.category?.name ?? "Zenti Venezuela"}</span>
              <h1>{product.name}</h1>
              <p>{product.description}</p>
              <div className="detail-price">{formatUsd(product.price)} <small>USD</small></div>
              <span className="stock-badge">{product.stock > 0 ? `${product.stock} unidades disponibles` : "Agotado"}</span>
              {Object.keys(product.specs ?? {}).length > 0 && (
                <table className="spec-table">
                  <tbody>
                    {Object.entries(product.specs ?? {}).map(([name, value]) => (
                      <tr key={name}><th>{name}</th><td>{formatSpec(value)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              <div className="detail-buy">
                <div className="quantity-control">
                  <button disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Restar cantidad">−</button>
                  <span>{quantity}</span>
                  <button disabled={quantity >= product.stock} onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))} aria-label="Sumar cantidad">+</button>
                </div>
                <button
                  className="button button-primary"
                  disabled={product.stock < 1}
                  onClick={() => {
                    addItem(product, quantity);
                    openCart();
                  }}
                >
                  {product.stock > 0 ? "Agregar al carrito" : "Agotado"}
                </button>
              </div>
              <p className="detail-stock">Inventario actualizado desde nuestra tienda.</p>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="catalog-loading">Cargando producto<span>...</span></div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
