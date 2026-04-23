import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, Timestamp, where } from "firebase/firestore";
import { requireFirestore } from "@/lib/firebase/client";
import { toDate } from "@/lib/firebase/mappers";
import { CartItem, DailySummary, Order, OrderItem, OrderStatus, SalesLineItem, ServiceType } from "@/types";
import { getTodayDateKey } from "@/lib/utils";

const ORDERS_COLLECTION = "orders";
const TABLES_COLLECTION = "tables";

function buildOrderItems(items: CartItem[]): OrderItem[] {
  return items.map((item) => ({
    productId: item.id,
    name: item.name,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    price: item.price,
  }));
}

function mergeOrderItems(existingItems: OrderItem[], nextItems: OrderItem[]) {
  const merged = new Map<string, OrderItem>();

  for (const item of [...existingItems, ...nextItems]) {
    const current = merged.get(item.productId);

    if (current) {
      merged.set(item.productId, {
        ...current,
        quantity: current.quantity + item.quantity,
      });
      continue;
    }

    merged.set(item.productId, { ...item });
  }

  return Array.from(merged.values());
}

function calculateTotal(items: OrderItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function mapOrder(documentId: string, data: Record<string, unknown>) {
  return {
    id: documentId,
    sessionId: String(data.sessionId ?? ""),
    serviceType: (data.serviceType ?? "takeaway") as ServiceType,
    tableId: data.tableId ? String(data.tableId) : undefined,
    tableNumber: data.tableNumber ? String(data.tableNumber) : undefined,
    items: (data.items ?? []) as OrderItem[],
    status: (data.status ?? "active") as OrderStatus,
    total: Number(data.total ?? 0),
    createdAt: toDate(data.createdAt as Timestamp | Date | null | undefined),
    updatedAt: toDate(data.updatedAt as Timestamp | Date | null | undefined),
    completedAt: toDate(data.completedAt as Timestamp | Date | null | undefined),
    canceledAt: toDate(data.canceledAt as Timestamp | Date | null | undefined),
  } satisfies Order;
}

export async function createOrder(payload: {
  sessionId: string;
  serviceType: ServiceType;
  tableId?: string;
  tableNumber?: string;
  items: CartItem[];
}) {
  const database = requireFirestore();
  const orderItems = buildOrderItems(payload.items);
  const orderRef = doc(collection(database, ORDERS_COLLECTION));

  await runTransaction(database, async (transaction) => {
    if (payload.serviceType === "dine-in") {
      if (!payload.tableId || !payload.tableNumber) {
        throw new Error("Please select an available table before placing the order.");
      }

      const tableRef = doc(database, TABLES_COLLECTION, payload.tableId);
      const tableSnapshot = await transaction.get(tableRef);

      if (!tableSnapshot.exists()) {
        throw new Error("Selected table could not be found.");
      }

      const tableData = tableSnapshot.data();

      if (!tableData.enabled) {
        throw new Error("Selected table is currently unavailable.");
      }

      const occupiedByAnotherSession =
        tableData.status === "occupied" && tableData.sessionId !== payload.sessionId;

      if (occupiedByAnotherSession) {
        throw new Error(`Table ${payload.tableNumber} is no longer available.`);
      }

      transaction.update(tableRef, {
        status: "occupied",
        sessionId: payload.sessionId,
        activeOrderId: orderRef.id,
        occupiedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    transaction.set(orderRef, {
      sessionId: payload.sessionId,
      serviceType: payload.serviceType,
      tableId: payload.tableId ?? null,
      tableNumber: payload.tableNumber ?? null,
      items: orderItems,
      total: calculateTotal(orderItems),
      status: "active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return orderRef.id;
}

export async function updateExistingOrder(payload: {
  orderId: string;
  sessionId: string;
  items: CartItem[];
  mode: "append" | "replace";
}) {
  const database = requireFirestore();
  const orderItems = buildOrderItems(payload.items);
  const orderRef = doc(database, ORDERS_COLLECTION, payload.orderId);

  await runTransaction(database, async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Active order could not be found.");
    }

    const orderData = orderSnapshot.data();

    if (orderData.sessionId !== payload.sessionId) {
      throw new Error("This order is locked to a different session.");
    }

    if (orderData.status !== "active") {
      throw new Error("Only active orders can be edited.");
    }

    const nextItems =
      payload.mode === "append"
        ? mergeOrderItems((orderData.items ?? []) as OrderItem[], orderItems)
        : orderItems;

    transaction.update(orderRef, {
      items: nextItems,
      total: calculateTotal(nextItems),
      updatedAt: serverTimestamp(),
    });
  });
}

export async function cancelOrder(orderId: string, sessionId?: string) {
  const database = requireFirestore();
  const orderRef = doc(database, ORDERS_COLLECTION, orderId);

  await runTransaction(database, async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Order could not be found.");
    }

    const orderData = orderSnapshot.data();

    if (sessionId && orderData.sessionId !== sessionId) {
      throw new Error("This order belongs to a different session.");
    }

    if (orderData.status !== "active") {
      throw new Error("Only active orders can be canceled.");
    }

    transaction.update(orderRef, {
      status: "canceled",
      canceledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (orderData.tableId) {
      const tableRef = doc(database, TABLES_COLLECTION, String(orderData.tableId));
      transaction.update(tableRef, {
        status: "available",
        sessionId: null,
        activeOrderId: null,
        occupiedAt: null,
        updatedAt: serverTimestamp(),
      });
    }
  });
}

export async function completeOrder(orderId: string) {
  const database = requireFirestore();
  const orderRef = doc(database, ORDERS_COLLECTION, orderId);

  await runTransaction(database, async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Order could not be found.");
    }

    const orderData = orderSnapshot.data();

    if (orderData.status !== "active") {
      throw new Error("Only active orders can be completed.");
    }

    transaction.update(orderRef, {
      status: "completed",
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (orderData.tableId) {
      const tableRef = doc(database, TABLES_COLLECTION, String(orderData.tableId));
      transaction.update(tableRef, {
        status: "available",
        sessionId: null,
        activeOrderId: null,
        occupiedAt: null,
        updatedAt: serverTimestamp(),
      });
    }
  });
}

export function subscribeToOrdersByStatus(
  statuses: OrderStatus[],
  callback: (orders: Order[]) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const ordersQuery =
    statuses.length === 1
      ? query(
          collection(database, ORDERS_COLLECTION),
          where("status", "==", statuses[0]),
        )
      : query(
          collection(database, ORDERS_COLLECTION),
          where("status", "in", statuses),
        );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const nextOrders = snapshot.docs
        .map((item) => mapOrder(item.id, item.data()))
        .sort((left, right) => {
          const leftTime = (left.updatedAt ?? left.createdAt)?.getTime() ?? 0;
          const rightTime = (right.updatedAt ?? right.createdAt)?.getTime() ?? 0;
          return rightTime - leftTime;
        });

      callback(nextOrders);
    },
    (error) => onError?.(error.message),
  );
}

export function subscribeToSessionActiveOrder(
  sessionId: string,
  callback: (order: Order | null) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const sessionQuery = query(
    collection(database, ORDERS_COLLECTION),
    where("sessionId", "==", sessionId),
    where("status", "==", "active"),
  );

  return onSnapshot(
    sessionQuery,
    (snapshot) => {
      const [first] = snapshot.docs.sort((left, right) => {
        const leftTime =
          toDate(left.data().updatedAt as Timestamp | Date | null | undefined)?.getTime() ?? 0;
        const rightTime =
          toDate(right.data().updatedAt as Timestamp | Date | null | undefined)?.getTime() ?? 0;
        return rightTime - leftTime;
      });
      callback(first ? mapOrder(first.id, first.data()) : null);
    },
    (error) => onError?.(error.message),
  );
}

export function buildDailySummary(orders: Order[], date = new Date()) {
  const dateKey = getTodayDateKey(date);
  const lines = new Map<string, SalesLineItem>();

  for (const order of orders) {
    for (const item of order.items) {
      const current = lines.get(item.productId);

      if (current) {
        current.quantity += item.quantity;
        current.revenue += item.quantity * item.price;
        continue;
      }

      lines.set(item.productId, {
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        revenue: item.quantity * item.price,
      });
    }
  }

  return {
    dateKey,
    totalSales: orders.reduce((sum, order) => sum + order.total, 0),
    completedOrders: orders.length,
    itemsSold: Array.from(lines.values()).sort((left, right) => right.quantity - left.quantity),
  } satisfies DailySummary;
}
