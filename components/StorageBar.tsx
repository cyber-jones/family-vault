"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { formatBytes } from "@/lib/ui-utils";
import { StorageQuota } from "@/lib/types";

export default function StorageBar() {
  const [quota, setQuota] = useState<StorageQuota | null>(null);

  useEffect(() => {
    api
      .storage()
      .then((res) => setQuota(res.quota))
      .catch(() => setQuota(null));
  }, []);

  if (!quota?.limit || !quota?.usage) return null;

  const used = parseInt(quota.usage, 10);
  const limit = parseInt(quota.limit, 10);
  const pct = Math.min(100, Math.round((used / limit) * 100));

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="font-medium flex items-center gap-1.5">☁️ Family Drive storage</span>
        <span className="text-slate-400">
          {formatBytes(used)} of {formatBytes(limit)}
        </span>
      </div>
      <div className="h-2 rounded-full bg-warm-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            pct > 90 ? "bg-red-500" : pct > 70 ? "bg-amber-500" : "bg-cove-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
