"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { formatUsd, productImage } from "@/lib/types";

export function CartDrawer() {
  const {
    items,
    total,
    drawerOpen,
    closeCart,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, closeCart]);

  if (!drawerOpen) return null;

  return (
    <>
      <button className="drawer-backdrop" onClick={closeCart} aria-label="Cerrar carrito" />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-head">
          <h2 id="cart-title">Tu carrito <span className="cart-count">{items.reduce((sum, item) => sum + item.quantity, 0)}</span></h2>
          <button className="icon-button" onClick={closeCart} aria-label="Cerrar">×</button>
        </div>
        {items.length === 0 ? (
          <div className="drawer-items drawer-empty">
            <strong>Tu carrito está vacío</strong>
            <span>Encuentra tu próxima solución Zenti.</span>
            <Link href="/#catalog" onClick={closeCart}>Explorar productos →</Link>
          </div>
        ) : (
          <div className="drawer-items">
            {items.map(({ product, quantity }) => (
              <article className="drawer-item" key={product.id}>
                <div className="drawer-item-image">
                  <Image src={productImage(product)} alt="" fill sizes="75px" />
                </div>
                <div>
                  <h3>{product.name}</h3>
                  <p>{formatUsd(product.price)} c/u</p>
                  <div className="quantity-control" aria-label={`Cantidad de ${product.name}`}>
                    <button onClick={() => decreaseQuantity(product.id)} aria-label="Restar">−</button>
                    <span>{quantity}</span>
                    <button onClick={() => increaseQuantity(product.id)} disabled={quantity >= product.stock} aria-label="Sumar">+</button>
                  </div>
                </div>
                <button className="remove-item" onClick={() => removeItem(product.id)} aria-label={`Eliminar ${product.name}`}>×</button>
              </article>
            ))}
          </div>
        )}
        <div className="drawer-foot">
          <div className="drawer-total"><span>Total estimado</span><strong>{formatUsd(total)}</strong></div>
          <Link className="button button-primary" href="/checkout" onClick={closeCart}>Ir a pagar <span aria-hidden="true">→</span></Link>
          <small>Los costos de envío se coordinan al confirmar tu pedido.</small>
        </div>
      </aside>
    </>
  );
}
