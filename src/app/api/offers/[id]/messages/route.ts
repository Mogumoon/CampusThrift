import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertParticipant } from "@/lib/offers";

type Params = { params: Promise<{ id: string }> };

async function resolveRoot(offerId: string, userId: string) {
  const result = await assertParticipant(offerId, userId);
  if (result.error || !result.thread) {
    return {
      error: result.error ?? "Tidak diizinkan.",
      rootId: null as string | null,
      thread: null,
    };
  }
  return { error: null, rootId: result.thread.root.id, thread: result.thread };
}

export async function GET(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum masuk." }, { status: 401 });

  const { id } = await params;
  const { error, rootId } = await resolveRoot(id, user.id);
  if (error || !rootId) {
    return NextResponse.json({ error }, { status: 403 });
  }

  // Ambil 200 pesan terbaru (desc), lalu balik ke urutan kronologis untuk ditampilkan.
  const messages = (
    await prisma.chatMessage.findMany({
      where: { offerId: rootId },
      orderBy: { createdAt: "desc" },
      include: { sender: { select: { id: true, name: true } } },
      take: 200,
    })
  ).reverse();

  return NextResponse.json({
    messages: messages.map((message) => ({
      id: message.id,
      body: message.body,
      senderId: message.senderId,
      senderName: message.sender.name,
      createdAt: message.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum masuk." }, { status: 401 });

  const { id } = await params;
  const { error, rootId, thread } = await resolveRoot(id, user.id);
  if (error || !rootId || !thread) {
    return NextResponse.json({ error }, { status: 403 });
  }

  const latest = thread.latest;
  const counterpartId =
    latest.buyerId === user.id ? latest.product.sellerId : latest.buyerId;
  const block = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: user.id, blockedId: counterpartId },
        { blockerId: counterpartId, blockedId: user.id },
      ],
    },
    select: { id: true },
  });
  if (block) {
    return NextResponse.json(
      { error: "Tidak bisa mengirim pesan ke pengguna yang diblokir." },
      { status: 403 },
    );
  }

  let payload: { body?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const body = typeof payload.body === "string" ? payload.body.trim() : "";
  if (!body) {
    return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
  }
  if (body.length > 1000) {
    return NextResponse.json({ error: "Pesan maksimal 1000 karakter." }, { status: 400 });
  }

  const message = await prisma.chatMessage.create({
    data: { offerId: rootId, senderId: user.id, body },
    include: { sender: { select: { id: true, name: true } } },
  });

  return NextResponse.json({
    message: {
      id: message.id,
      body: message.body,
      senderId: message.senderId,
      senderName: message.sender.name,
      createdAt: message.createdAt.toISOString(),
    },
  });
}
