import { db } from "@/lib/db";
import { PermissionLevel, ShareMode } from "@prisma/client";

export type PermissionAction =
  | "order:view"
  | "order:edit"
  | "order:delete"
  | "order:reorder"
  | "order:share";

export function mapPermission(
  basePermission: PermissionLevel,
  action: PermissionAction
): boolean {
  const matrix: Record<PermissionLevel, PermissionAction[]> = {
    [PermissionLevel.VIEW]: ["order:view"],
    [PermissionLevel.EDIT]: ["order:view", "order:edit"],
    [PermissionLevel.REORDER]: ["order:view", "order:reorder"],
  };

  return matrix[basePermission]?.includes(action) ?? false;
}

export async function checkOrderPermission({
  orderId,
  userId,
  shareToken,
  action,
}: {
  orderId: string;
  userId?: string | null;
  shareToken?: string | null;
  action: PermissionAction;
}): Promise<boolean> {
  const order = await db.order.findUnique({
    where: { id: orderId },
  });

  if (!order) return false;

  // 1. Owner always allowed
  if (userId && order.ownerId === userId) {
    return true;
  }

  // 2. Explicit user permissions
  if (userId) {
    const permission = await db.orderPermission.findFirst({
      where: {
        orderId,
        userId,
      },
    });

    if (permission && mapPermission(permission.permission, action)) {
      return true;
    }
  }

  // 3. Share Token Permission
  if (shareToken) {
    const token = await db.shareToken.findUnique({
      where: { token: shareToken },
    });

    if (token && token.orderId === orderId) {
      if (token.expiresAt && token.expiresAt < new Date()) {
        return false;
      }
      if (token.maxUses && token.usageCount >= token.maxUses) {
        return false;
      }

      if (mapPermission(token.permission, action)) {
        // Increment usage count asynchronously
        db.shareToken.update({
          where: { id: token.id },
          data: { usageCount: { increment: 1 } },
        }).catch(console.error);
        
        return true;
      }
    }
  }

  // 4. Public Mode
  if (order.shareMode === ShareMode.PUBLIC && action === "order:view") {
    return true;
  }

  return false;
}
