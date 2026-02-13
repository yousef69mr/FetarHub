import { Server as NetServer } from "http";
import { Server as SocketIOServer } from "socket.io";

let io: SocketIOServer;

export const initSocket = (server: NetServer) => {
  io = new SocketIOServer(server, {
    path: "/api/socket",
    addTrailingSlash: false,
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join-order", (orderId: string) => {
      console.log(`Socket ${socket.id} joining order: ${orderId}`);
      socket.join(`order-${orderId}`);
    });

    socket.on("leave-order", (orderId: string) => {
      console.log(`Socket ${socket.id} leaving order: ${orderId}`);
      socket.leave(`order-${orderId}`);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
