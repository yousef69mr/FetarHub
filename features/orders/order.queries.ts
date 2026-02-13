import { useQuery } from "@tanstack/react-query";

export function useOrder(orderId: string, shareToken?: string) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const url = new URL(`/api/orders/${orderId}`, window.location.origin);
      if (shareToken) {
        url.searchParams.set("token", shareToken);
      }
      
      const res = await fetch(url.toString());
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to fetch order");
      }
      return res.json();
    },
    enabled: !!orderId,
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
  });
}
