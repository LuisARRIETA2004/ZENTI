export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  stock: number;
  specs: Record<string, unknown> | null;
  images: string[];
  category: Category;
};

export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "CANCELLED";

export type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  totalAmount: number | string;
  paymentMethod: "ZELLE" | "PAGO_MOVIL" | "BINANCE";
  paymentReference: string;
  status: OrderStatus;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number | string;
    product: Product;
  }>;
};

export const productImage = (product: Product): string => {
  const svgImage = product.images?.find((image) => image.endsWith(".svg"));
  return svgImage ?? `/images/${product.slug}.svg`;
};

export const formatUsd = (amount: number | string): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(amount));

export const formatSpec = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(formatSpec).join(", ");
  }
  return value == null ? "" : JSON.stringify(value);
};
