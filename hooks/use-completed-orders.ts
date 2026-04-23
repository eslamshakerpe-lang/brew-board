"use client";

import { useEffect, useMemo, useState } from "react";
import { buildDailySummary } from "@/lib/firebase/orders";
import { getTodayDateKey } from "@/lib/utils";
import { useOrders } from "@/hooks/use-orders";

export function useCompletedOrders() {
  const queryState = useOrders(["completed"]);
  const [now, setNow] = useState(() => new Date());
  const todayKey = getTodayDateKey(now);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const todaysOrders = useMemo(
    () =>
      queryState.orders.filter(
        (order) =>
          order.completedAt &&
          getTodayDateKey(order.completedAt) === todayKey,
      ),
    [queryState.orders, todayKey],
  );

  const dailySummary = useMemo(() => buildDailySummary(todaysOrders), [todaysOrders]);

  return {
    ...queryState,
    todaysOrders,
    dailySummary,
  };
}
