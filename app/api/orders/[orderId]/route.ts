import { db } from "@/lib/db";
import { withOrderPermission } from "@/lib/permissions/permission.middleware";
import { NextResponse } from "next/server";

export const GET = withOrderPermission(
  "order:view",
  async (req, { params }) => {
    const { orderId } = params;

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order);
  }
);

export const PATCH = withOrderPermission(
  "order:edit",
  async (req, { params }) => {
    const { orderId } = params;
    const body = await req.json();

    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data: {
        title: body.title,
        status: body.status,
        shareMode: body.shareMode,
      },
    });

    return NextResponse.json(updatedOrder);
  }
);
