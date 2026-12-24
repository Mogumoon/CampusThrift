"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { formatDateTime } from "@/lib/utils";

type Message = {
  id: string;
  body: string;
  senderId: string;
  senderName: string;
  createdAt: string;
};

export function ChatBox({
  offerId,
  initialMessages,
  currentUserId,
}: {
  offerId: string;
  initialMessages: Message[];
  currentUserId: string;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasUnread, setHasUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const lastCountRef = useRef(initialMessages.length);
  const firstScrollRef = useRef(true);

  async function refresh() {
    try {
      const response = await fetch(`/api/offers/${offerId}/messages`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { messages: Message[] };
      setMessages(data.messages);
    } catch {
      // polling gagal sesekali tidak perlu mengganggu UI
    }
  }

  useEffect(() => {
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offerId]);

  // Auto-scroll hanya kalau pengguna sedang di bawah; kalau sedang membaca pesan lama,
  // tampilkan tombol "pesan baru" daripada posisi baca direbut.
  useEffect(() => {
    if (nearBottomRef.current) {
      bottomRef.current?.scrollIntoView({
        behavior: firstScrollRef.current ? "auto" : "smooth",
        block: "nearest",
      });
      setHasUnread(false);
    } else if (messages.length > lastCountRef.current) {
      setHasUnread(true);
    }
    lastCountRef.current = messages.length;
    firstScrollRef.current = false;
  }, [messages.length]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    nearBottomRef.current = near;
    if (near) setHasUnread(false);
  }

  function jumpToBottom() {
    nearBottomRef.current = true;
    setHasUnread(false);
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim() || sending) return;

    setSending(true);
    setError(null);
    try {
      const response = await fetch(`/api/offers/${offerId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Gagal mengirim pesan.");
        return;
      }
      nearBottomRef.current = true;
      setMessages((prev) => [...prev, data.message as Message]);
      setBody("");
    } catch {
      setError("Koneksi bermasalah, coba lagi.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="text-sm font-semibold text-ink">Ruang diskusi</p>
        <span className="text-[10px] text-muted-strong">Pesan tersimpan bersama negosiasi</span>
      </div>

      <div className="relative">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-label="Pesan diskusi"
        className="max-h-80 space-y-3 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-strong">
            Belum ada pesan. Sapa penjual atau pembeli untuk menyepakati waktu COD.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.senderId === currentUserId;
            return (
              <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] ${mine ? "text-right" : "text-left"}`}>
                  <p className="mb-0.5 text-[10px] text-muted-strong">
                    {mine ? "Kamu" : message.senderName} · {formatDateTime(message.createdAt)}
                  </p>
                  <p
                    className={`whitespace-pre-line rounded-lg px-3 py-2 text-sm ${
                      mine
                        ? "rounded-br-md bg-[var(--color-brand-soft)] text-[var(--color-brand-dark)]"
                        : "rounded-bl-md bg-[var(--color-cream)] text-[var(--color-ink)]"
                    }`}
                  >
                    {message.body}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      {hasUnread ? (
        <button
          type="button"
          onClick={jumpToBottom}
          className="btn-secondary absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-3 py-1.5 text-[11px] shadow-[var(--shadow-soft)]"
        >
          Pesan baru di bawah
        </button>
      ) : null}
      </div>

      <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={1}
          maxLength={1000}
          placeholder="Tulis pesan, misal: bisa COD besok sore di lobi D?"
          className="field min-h-10 flex-1 resize-none py-2 text-sm"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send(event);
            }
          }}
        />
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="btn-secondary size-11 shrink-0 p-0"
          aria-label="Kirim pesan"
        >
          {sending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
        </button>
      </form>
      {error ? <p className="px-3 pb-2 text-[11px] text-[var(--color-danger)]">{error}</p> : null}
    </div>
  );
}
