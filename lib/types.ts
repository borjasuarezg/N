export type DeliveryType = "recoger" | "domicilio";

export type OrderStatus =
  | "pendiente"
  | "en_cocina"
  | "listo"
  | "en_camino"
  | "entregado";

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  is_available: boolean;
  updated_at: string;
};

export type Order = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  items_summary: string;
  total_price: number;
  delivery_type: DeliveryType;
  delivery_address: string;
  status: OrderStatus;
  transcript: string;
  recording_url: string;
  created_at: string;
};

export type CartaDisponible = {
  nombre: string;
  categoria: string;
  precio: number;
};

export type CheckStockResponse = {
  mensaje: string;
  productos_agotados: string[];
  carta_disponible: CartaDisponible[];
  actualizado_en: string;
};

export const ESTADOS_PEDIDO: OrderStatus[] = [
  "pendiente",
  "en_cocina",
  "listo",
  "en_camino",
  "entregado",
];

export const ESTADOS_ACTIVOS: OrderStatus[] = [
  "pendiente",
  "en_cocina",
  "listo",
  "en_camino",
];

export const ETIQUETAS_ESTADO: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  en_cocina: "En cocina",
  listo: "Listo",
  en_camino: "En camino",
  entregado: "Entregado",
};
