export type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  storagePath?: string;
  createdAt?: Date | null;
};

export type CartItem = Product & {
  quantity: number;
};

export type OrderItem = {
  productId: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  status: "active" | "completed";
  total: number;
  createdAt?: Date | null;
};

