import { db } from "@/lib/db";
import { PermissionLevel } from "@prisma/client";

export async function createShareToken({
  orderId,
  permission = PermissionLevel.VIEW,
  expiresInDays,
  maxUses,
}: {
  orderId: string;
  permission?: PermissionLevel;
  expiresInDays?: number;
  maxUses?: number;
}) {
  const token = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
  const expiresAt = expiresInDays ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000) : null;

  return await db.shareToken.create({
    data: {
      orderId,
      token,
      permission,
      expiresAt,
      maxUses,
    },
  });
}

export async function validateShareToken(token: string) {
  const shareToken = await db.shareToken.findUnique({
    where: { token },
    include: { order: true },
  });

  if (!shareToken) return null;

  if (shareToken.expiresAt && shareToken.expiresAt < new Date()) {
    return null;
  }

  if (shareToken.maxUses && shareToken.usageCount >= shareToken.maxUses) {
    return null;
  }

  return shareToken;
}
