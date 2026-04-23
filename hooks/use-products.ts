"use client";

import { useEffect, useState } from "react";
import { subscribeToProducts } from "@/lib/firebase/products";
import { Product } from "@/types";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToProducts(
        (nextProducts) => {
          setProducts(nextProducts);
          setLoading(false);
        },
        (message) => {
          setError(message);
          setLoading(false);
        },
      );

      return unsubscribe;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to load products.";
      setError(message);
      setLoading(false);
    }
  }, []);

  return { products, loading, error };
}
