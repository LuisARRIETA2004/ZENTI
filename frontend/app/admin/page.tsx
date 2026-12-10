"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { formatUsd, type Order, type OrderStatus, type Product } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ORDER_STATUSES: OrderStatus[] = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

function messageFromBody(body: unknown, fallback: string): string {
  return body && typeof body === "object" && "error" in body ? String(body.error) : fallback;
}

export default function AdminPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeProducts, setActiveProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (sessionToken: string) => {
    if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");

    const [ordersResponse, productsResponse] = await Promise.all([
      fetch(`${API_URL}/orders`, { headers: { Authorization: `Bearer ${sessionToken}` } }),
      fetch(`${API_URL}/products`),
    ]);

    if (ordersResponse.status === 401) {
      window.localStorage.removeItem("zenti-admin-token");
      router.replace("/admin/login");
      return null;
    }
    const ordersBody: unknown = await ordersResponse.json();
    if (!ordersResponse.ok) throw new Error(messageFromBody(ordersBody, "No se pudieron cargar las órdenes."));
    if (!Array.isArray(ordersBody)) throw new Error("El API devolvió un listado de órdenes inválido.");

    if (!productsResponse.ok) throw new Error("No se pudieron cargar los productos.");
    const productsBody: unknown = await productsResponse.json();
    return {
      orders: ordersBody as Order[],
      activeProducts: Array.isArray(productsBody) ? (productsBody as Product[]).length : 0,
    };
  }, [router]);

  useEffect(() => {
    const sessionToken = window.localStorage.getItem("zenti-admin-token");
    if (!sessionToken) {
      router.replace("/admin/login");
      return;
    }
    void loadDashboard(sessionToken)
      .then((dashboard) => {
        if (dashboard) {
          setOrders(dashboard.orders);
          setActiveProducts(dashboard.activeProducts);
        }
      })
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "No se pudo cargar el panel."))
      .finally(() => setLoading(false));
  }, [loadDashboard, router]);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setError("");
    try {
      const sessionToken = window.localStorage.getItem("zenti-admin-token");
      if (!sessionToken) {
        router.replace("/admin/login");
        return;
      }
      const response = await fetch(`${API_URL}/orders/${encodeURIComponent(orderId)}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const body: unknown = await response.json();
      if (response.status === 401) {
        window.localStorage.removeItem("zenti-admin-token");
        router.replace("/admin/login");
        return;
      }
      if (!response.ok) throw new Error(messageFromBody(body, "No se pudo actualizar el estado."));
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Error inesperado al actualizar el estado.");
    }
  }

  function logout() {
    window.localStorage.removeItem("zenti-admin-token");
    router.replace("/admin/login");
  }

  const pendingOrders = orders.filter((order) => order.status === "PENDING").length;
  const revenue = orders
    .filter((order) => order.status === "PAID" || order.status === "SHIPPED")
    .reduce((sum, order) => sum + Number(order.totalAmount), 0);

  return (
    <>
      <SiteHeader />
      <main className="admin-page">
        <div className="admin-title">
          <div><span className="eyebrow">ZENTI / OPERACIONES</span><h1>Panel administrativo</h1><p>Gestiona órdenes y seguimiento de pagos.</p></div>
          <button className="button admin-logout" onClick={logout}>Cerrar sesión</button>
        </div>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <section className="admin-kpis" aria-label="Indicadores">
          <article className="kpi-card"><span>INGRESOS CONFIRMADOS</span><strong>{formatUsd(revenue)} <small>USD</small></strong></article>
          <article className="kpi-card"><span>ÓRDENES PENDIENTES</span><strong>{pendingOrders.toString().padStart(2, "0")}</strong></article>
          <article className="kpi-card"><span>PRODUCTOS ACTIVOS</span><strong>{activeProducts.toString().padStart(2, "0")}</strong></article>
        </section>

        <section>
          <div className="section-heading" style={{ margin: "35px 0 18px" }}>
            <div><span className="eyebrow">ACTIVIDAD RECIENTE</span><h2 style={{ fontSize: 24 }}>Órdenes</h2></div>
            <span className="catalog-count">{orders.length} EN TOTAL</span>
          </div>
          {loading ? <div className="catalog-loading">Cargando órdenes<span>...</span></div> : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Cliente / teléfono</th><th>Productos</th><th>Método / referencia</th><th>Total</th><th>Estado</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.customerName}</strong><br />{order.customerPhone}<br /><span style={{ color: "#8096ad" }}>{new Date(order.createdAt).toLocaleDateString("es-VE")}</span></td>
                      <td>{order.items.map((item) => `${item.product.name} × ${item.quantity}`).join(", ")}</td>
                      <td><span className="status-pill">{order.paymentMethod}</span><br />Ref. {order.paymentReference}</td>
                      <td>{formatUsd(order.totalAmount)}</td>
                      <td>
                        <select aria-label={`Estado de la orden ${order.id}`} value={order.status} onChange={(event) => void updateStatus(order.id, event.target.value as OrderStatus)}>
                          {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {!orders.length && <tr><td colSpan={5}>No hay órdenes registradas.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
