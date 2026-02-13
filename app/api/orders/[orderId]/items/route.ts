import { db } from "@/lib/db";
import { withOrderPermission } from "@/lib/permissions/permission.middleware";
import { getIO } from "@/server/socket";
import { NextResponse } from "next/server";

export const POST = withOrderPermission(
  "order:edit",
  async (req, { params }) => {
    const { orderId } = params;
    const { name, quantity, notes } = await req.json();

    const item = await db.orderItem.create({
      data: {
        orderId,
        name,
        quantity,
        notes,
      },
    });

    // Broadcast to the order room
    try {
      const io = getIO();
      io.to(`order-${orderId}`).emit("item-added", item);
    } catch (e) {
      console.warn("Socket.io not initialized, skipping broadcast");
    }

    return NextResponse.json(item);
  }
);

export const GET = withOrderPermission(
  "order:view",
  async (req, { params }) => {
    const { orderId } = params;

    const items = await db.orderItem.findMany({
      where: { orderId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(items);
  }
);
