"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { useCart } from "@/context/CartContext";
import { formatUsd } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
type PaymentMethod = "ZELLE" | "PAGO_MOVIL" | "BINANCE";

const paymentInstructions: Record<PaymentMethod, { title: string; detail: string; accountDetails: string[] }> = {
  ZELLE: {
    title: "Pago por Zelle",
    detail: "Antes de transferir, solicita al equipo Zenti el correo y nombre del titular de la cuenta.",
    accountDetails: [
      process.env.NEXT_PUBLIC_ZELLE_EMAIL ? `Correo: ${process.env.NEXT_PUBLIC_ZELLE_EMAIL}` : "",
      process.env.NEXT_PUBLIC_ZELLE_HOLDER ? `Titular: ${process.env.NEXT_PUBLIC_ZELLE_HOLDER}` : "",
    ].filter(Boolean),
  },
  PAGO_MOVIL: {
    title: "Pago Móvil",
    detail: "Confirma con Zenti el banco, RIF y teléfono de pago móvil vigentes antes de realizar el pago.",
    accountDetails: [
      process.env.NEXT_PUBLIC_PAGO_MOVIL_BANK ? `Banco: ${process.env.NEXT_PUBLIC_PAGO_MOVIL_BANK}` : "",
      process.env.NEXT_PUBLIC_PAGO_MOVIL_PHONE ? `Teléfono: ${process.env.NEXT_PUBLIC_PAGO_MOVIL_PHONE}` : "",
      process.env.NEXT_PUBLIC_PAGO_MOVIL_RIF ? `RIF: ${process.env.NEXT_PUBLIC_PAGO_MOVIL_RIF}` : "",
    ].filter(Boolean),
  },
  BINANCE: {
    title: "Pago por Binance",
    detail: "Solicita al equipo Zenti el identificador de pago oficial antes de transferir.",
    accountDetails: [
      process.env.NEXT_PUBLIC_BINANCE_PAY_ID ? `Binance Pay ID: ${process.env.NEXT_PUBLIC_BINANCE_PAY_ID}` : "",
    ].filter(Boolean),
  },
};

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ZELLE");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Agrega al menos un producto antes de continuar.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const order = {
      customerName: String(formData.get("customerName") ?? "").trim(),
      customerPhone: String(formData.get("customerPhone") ?? "").trim(),
      shippingAddress: String(formData.get("shippingAddress") ?? "").trim(),
      paymentMethod,
      paymentReference: String(formData.get("paymentReference") ?? "").trim(),
      items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
    };

    setSubmitting(true);
    try {
      if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });

      const responseBody: unknown = await response.json();
      if (!response.ok) {
        const message = responseBody && typeof responseBody === "object" && "error" in responseBody
          ? String(responseBody.error)
          : "No se pudo crear el pedido.";
        throw new Error(message);
      }
      if (!responseBody || typeof responseBody !== "object" || !("id" in responseBody)) {
        throw new Error("El pedido se procesó, pero no recibimos su número de confirmación.");
      }

      setOrderId(String(responseBody.id));
      clearCart();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Error inesperado al enviar el pedido.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        {orderId ? (
          <section className="confirmation">
            <div className="confirmation-icon" aria-hidden="true">✓</div>
            <span className="eyebrow">PEDIDO RECIBIDO</span>
            <h1>Gracias por elegir Zenti.</h1>
            <p>Tu orden fue registrada. Nuestro equipo coordinará contigo los detalles del pago y el envío.</p>
            <div className="order-reference">ORDEN · {orderId}</div>
            <div><Link className="button button-primary" href="/">Volver a la tienda</Link></div>
          </section>
        ) : (
          <>
            <div className="breadcrumbs"><Link href="/">Inicio</Link><span>/</span><span>Checkout</span></div>
            <div className="checkout-grid">
              <form className="panel" onSubmit={submitOrder}>
                <span className="eyebrow">CASI LISTO</span>
                <h1>Finaliza tu pedido</h1>
                <p className="panel-intro">Déjanos tus datos para coordinar la entrega y confirmar el pago.</p>
                <div className="form-grid">
                  <div className="field field-wide">
                    <label htmlFor="customerName">Nombre completo</label>
                    <input id="customerName" name="customerName" autoComplete="name" required minLength={2} maxLength={120} />
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="customerPhone">Teléfono WhatsApp</label>
                    <input id="customerPhone" name="customerPhone" type="tel" autoComplete="tel" required minLength={7} maxLength={30} placeholder="+58 412 000 0000" />
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="shippingAddress">Ciudad y dirección de envío</label>
                    <textarea id="shippingAddress" name="shippingAddress" autoComplete="street-address" required minLength={5} maxLength={500} placeholder="Ciudad, municipio, calle y referencias" />
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="paymentMethod">Método de pago</label>
                    <select id="paymentMethod" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}>
                      <option value="ZELLE">Zelle</option>
                      <option value="PAGO_MOVIL">Pago Móvil</option>
                      <option value="BINANCE">Binance</option>
                    </select>
                  </div>
                  <div className="field field-wide">
                    <div className="payment-details" aria-live="polite">
                      <strong>{paymentInstructions[paymentMethod].title}</strong>
                      {paymentInstructions[paymentMethod].accountDetails.length > 0
                        ? paymentInstructions[paymentMethod].accountDetails.join(" · ")
                        : paymentInstructions[paymentMethod].detail}
                    </div>
                    <label htmlFor="paymentReference">Número de referencia</label>
                    <input id="paymentReference" name="paymentReference" required minLength={2} maxLength={100} placeholder="Referencia de la transferencia" />
                  </div>
                </div>
                {error && <div className="notice notice-error" role="alert">{error}</div>}
                <button className="button button-primary checkout-submit" type="submit" disabled={submitting || items.length === 0}>
                  {submitting ? "Enviando pedido..." : "Confirmar pedido"}
                </button>
              </form>

              <aside className="panel checkout-summary">
                <h2>Resumen del pedido</h2>
                {items.map(({ product, quantity }) => (
                  <div className="summary-line" key={product.id}>
                    <span>{product.name} × {quantity}</span>
                    <strong>{formatUsd(Number(product.price) * quantity)}</strong>
                  </div>
                ))}
                {items.length === 0 && <p className="panel-intro">Tu carrito está vacío.</p>}
                <div className="summary-total"><span>Total</span><strong>{formatUsd(total)}</strong></div>
                <p className="panel-intro" style={{ margin: "15px 0 0" }}>El stock se confirma y descuenta al crear el pedido.</p>
              </aside>
            </div>
          </>
        )}
      </main>
    </>
  );
}
