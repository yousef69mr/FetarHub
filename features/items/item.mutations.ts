import { useMutation, useQueryClient } from "@tanstack/react-query";

interface AddItemInput {
  name: string;
  quantity: number;
  notes?: string;
}

export function useAddItem(orderId: string, shareToken?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newItem: AddItemInput) => {
      const url = new URL(`/api/orders/${orderId}/items`, window.location.origin);
      if (shareToken) {
        url.searchParams.set("token", shareToken);
      }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newItem),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to add item");
      }
      return res.json();
    },

    onMutate: async (newItem) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: ["order", orderId] });

      // Snapshot the previous value
      const previousOrder = queryClient.getQueryData(["order", orderId]);

      // Optimistically update to the new value
      queryClient.setQueryData(["order", orderId], (old: any) => ({
        ...old,
        items: [
          ...(old?.items || []),
          { ...newItem, id: "temp-id-" + Math.random(), createdAt: new Date().toISOString() },
        ],
      }));

      // Return a context object with the snapshotted value
      return { previousOrder };
    },

    onError: (err, newItem, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousOrder) {
        queryClient.setQueryData(["order", orderId], context.previousOrder);
      }
    },

    onSettled: () => {
      // Always refetch after error or success:
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    },
  });
}

export function useDeleteItem(orderId: string, shareToken?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const url = new URL(`/api/orders/${orderId}/items/${itemId}`, window.location.origin);
      if (shareToken) {
        url.searchParams.set("token", shareToken);
      }

      const res = await fetch(url.toString(), {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete item");
      }
      return res.json();
    },

    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: ["order", orderId] });
      const previousOrder = queryClient.getQueryData(["order", orderId]);

      queryClient.setQueryData(["order", orderId], (old: any) => ({
        ...old,
        items: old?.items?.filter((item: any) => item.id !== itemId) || [],
      }));

      return { previousOrder };
    },

    onError: (err, itemId, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(["order", orderId], context.previousOrder);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    },
  });
}
