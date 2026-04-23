export type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  createdAt?: Date | null;
};

export type CartItem = Product & {
  quantity: number;
};

export type ServiceType = "takeaway" | "dine-in";

export type OrderStatus = "active" | "completed" | "canceled";

export type OrderItem = {
  productId: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  sessionId: string;
  serviceType: ServiceType;
  tableId?: string;
  tableNumber?: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  completedAt?: Date | null;
  canceledAt?: Date | null;
};

export type TableStatus = "available" | "occupied";

export type TableRecord = {
  id: string;
  number: number;
  label: string;
  enabled: boolean;
  status: TableStatus;
  sessionId?: string;
  activeOrderId?: string;
  occupiedAt?: Date | null;
  updatedAt?: Date | null;
};

export type TableSettings = {
  tableCount: number;
};

export type SalesLineItem = {
  productId: string;
  name: string;
  quantity: number;
  revenue: number;
};

export type DailySummary = {
  dateKey: string;
  totalSales: number;
  completedOrders: number;
  itemsSold: SalesLineItem[];
};
