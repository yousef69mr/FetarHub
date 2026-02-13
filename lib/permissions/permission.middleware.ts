import { NextRequest, NextResponse } from "next/server";
import { checkOrderPermission, PermissionAction } from "./permission.engine";

export type RouteHandler = (
  req: NextRequest,
  context: { params: { orderId: string }; [key: string]: any }
) => Promise<NextResponse>;

export function withOrderPermission(action: PermissionAction, handler: RouteHandler) {
  return async (req: NextRequest, context: any) => {
    // Note: Next.js 15+ params are async
    const params = await context.params;
    const orderId = params.orderId;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is missing" }, { status: 400 });
    }

    const userId = req.headers.get("x-user-id");
    const shareToken = req.headers.get("x-share-token") || req.nextUrl.searchParams.get("token");

    const allowed = await checkOrderPermission({
      orderId,
      userId,
      shareToken,
      action,
    });

    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return handler(req, { ...context, params });
  };
}
