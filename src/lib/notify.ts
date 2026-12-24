import "server-only";

import type { NotificationType } from "@prisma/client";
import { prisma } from "./prisma";

export async function notify(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  link?: string;
}) {
  if (!params.userId) return;
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      body: params.body ?? null,
      link: params.link ?? null,
    },
  });
}

export async function notifyMany(
  userIds: string[],
  params: Omit<Parameters<typeof notify>[0], "userId">,
) {
  const unique = [...new Set(userIds)];
  for (const userId of unique) {
    await notify({ ...params, userId });
  }
}
