import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatSpec, formatUsd, productImage, type Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, openCart } = useCart();
  const specs = Object.entries(product.specs ?? {}).slice(0, 2);

  function addToCart() {
    addItem(product);
    openCart();
  }

  return (
    <article className="product-card">
      <Link className="product-visual" href={`/products/${product.slug}`} aria-label={`Ver ${product.name}`}>
        <span className="stock-badge">{product.stock > 0 ? `${product.stock} disponibles` : "Agotado"}</span>
        <Image src={productImage(product)} alt={product.name} fill sizes="(max-width: 700px) 90vw, (max-width: 1000px) 45vw, 30vw" />
      </Link>
      <div className="product-copy">
        <div className="product-meta"><span>{product.category?.name ?? "Zenti"}</span><span>ZT / {product.slug.split("-").pop()?.toUpperCase()}</span></div>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        {specs.length > 0 && (
          <ul className="spec-list">
            {specs.map(([name, value]) => (
              <li key={name}><span>{name}</span><strong>{formatSpec(value)}</strong></li>
            ))}
          </ul>
        )}
        <div className="product-card-footer">
          <div className="product-price"><small>USD</small>{formatUsd(product.price)}</div>
          <div className="product-actions">
            <Link href={`/products/${product.slug}`}>Ver detalles</Link>
            <button disabled={product.stock < 1} onClick={addToCart}>Agregar</button>
          </div>
        </div>
      </div>
    </article>
  );
}
