import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { requireFirestore } from "@/lib/firebase/client";
import { toDate } from "@/lib/firebase/mappers";
import { CartItem, Order, OrderItem } from "@/types";

export async function submitOrder(payload: {
  tableNumber: string;
  items: CartItem[];
}) {
  const database = requireFirestore();
  const items: OrderItem[] = payload.items.map((item) => ({
    productId: item.id,
    name: item.name,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    price: item.price,
  }));

  await addDoc(collection(database, "orders"), {
    tableNumber: payload.tableNumber.trim(),
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    status: "active",
    createdAt: serverTimestamp(),
  });
}

export function subscribeToActiveOrders(
  callback: (orders: Order[]) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const ordersQuery = query(
    collection(database, "orders"),
    where("status", "==", "active"),
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const nextOrders = snapshot.docs
        .map((item) => {
          const data = item.data();

          return {
            id: item.id,
            tableNumber: data.tableNumber,
            status: data.status,
            total: Number(data.total ?? 0),
            items: (data.items ?? []) as OrderItem[],
            createdAt: toDate(data.createdAt),
          } satisfies Order;
        })
        .sort((left, right) => {
          const leftTime = left.createdAt?.getTime() ?? 0;
          const rightTime = right.createdAt?.getTime() ?? 0;
          return leftTime - rightTime;
        });

      callback(nextOrders);
    },
    (error) => {
      onError?.(error.message);
    },
  );
}

export async function completeOrder(orderId: string) {
  const database = requireFirestore();
  await updateDoc(doc(database, "orders", orderId), {
    status: "completed",
    completedAt: serverTimestamp(),
  });
}
