"use client";

import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

let socket: Socket;

export function useOrderSocket(orderId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!orderId) return;

    // Initialize socket
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "", {
        path: "/api/socket",
      });
    }

    socket.emit("join-order", orderId);

    socket.on("item-added", (item: any) => {
      queryClient.setQueryData(["order", orderId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          items: [...(old.items || []), item],
        };
      });
    });

    socket.on("item-deleted", (itemId: string) => {
      queryClient.setQueryData(["order", orderId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items?.filter((i: any) => i.id !== itemId) || [],
        };
      });
    });

    socket.on("item-updated", (updatedItem: any) => {
      queryClient.setQueryData(["order", orderId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items?.map((i: any) => i.id === updatedItem.id ? updatedItem : i) || [],
        };
      });
    });

    return () => {
      socket.emit("leave-order", orderId);
      socket.off("item-added");
      socket.off("item-deleted");
      socket.off("item-updated");
    };
  }, [orderId, queryClient]);

  return socket;
}
