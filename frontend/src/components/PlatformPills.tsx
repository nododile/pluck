"use client";

import { useEffect, useState } from "react";

import { fetchStats } from "@/lib/api";

import { IconTikTok } from "./icons";

const POLL_INTERVAL_MS = 15_000;

export function PlatformPills() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const tick = async () => {
      try {
        const data = await fetchStats(controller.signal);
        if (!cancelled) setCount(data.tiktok);
      } catch {
        // Stats are non-essential, so failures stay silent and the row still renders.
      }
    };

    tick();
    const id = setInterval(tick, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(id);
    };
  }, []);

  return (
    <div
      id="supported"
      className="flex items-center justify-center gap-1.5 text-[13px]"
      style={{ color: "var(--ink-tertiary)" }}
    >
      <IconTikTok />
      <span>TikTok videos</span>
      {count != null && count > 0 && (
        <span
          className="ml-1 px-1.5 py-0.5 rounded text-[11px] tabular-nums"
          style={{ background: "var(--muted)", color: "var(--ink-secondary)" }}
        >
          {count} plucked
        </span>
      )}
    </div>
  );
}
