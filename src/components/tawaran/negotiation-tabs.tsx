"use client";

import { useState, type ReactNode } from "react";

export function NegotiationTabs({
  timeline,
  chat,
}: {
  timeline: ReactNode;
  chat: ReactNode;
}) {
  const [tab, setTab] = useState<"timeline" | "chat">("timeline");

  return (
    <div>
      <div
        className="mb-3 flex gap-1 rounded-full border border-line bg-surface p-1 lg:hidden"
        role="tablist"
        aria-label="Riwayat negosiasi dan diskusi"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "timeline"}
          onClick={() => setTab("timeline")}
          className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold transition ${
            tab === "timeline" ? "bg-brand text-white" : "text-muted-strong hover:text-ink"
          }`}
        >
          Timeline tawaran
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "chat"}
          onClick={() => setTab("chat")}
          className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold transition ${
            tab === "chat" ? "bg-brand text-white" : "text-muted-strong hover:text-ink"
          }`}
        >
          Diskusi
        </button>
      </div>

      <div className={`${tab === "timeline" ? "block" : "hidden"} lg:block`}>{timeline}</div>
      <div className={`${tab === "chat" ? "mt-4 block" : "hidden"} lg:mt-5 lg:block`}>{chat}</div>
    </div>
  );
}
