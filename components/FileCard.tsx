"use client";

import { useState } from "react";
import { DriveFile } from "@/lib/types";
import { formatBytes, formatDate, isImage } from "@/lib/ui-utils";

interface FileCardProps {
  file: DriveFile;
  downloadUrl: string;
  onDelete: () => Promise<void>;
}

export default function FileCard({ file, downloadUrl, onDelete }: FileCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const image = isImage(file.mimeType);

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <div className="card overflow-hidden group animate-fadeIn">
      <div className="aspect-square bg-warm-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden relative">
        {image && file.thumbnailLink ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={file.thumbnailLink}
            alt={file.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-5xl">{image ? "🖼️" : "📄"}</span>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
          <a href={downloadUrl} className="btn-secondary !px-3 !py-2 text-xs" title="Download">
            ⬇️
          </a>
          <button
            onClick={() => setConfirming(true)}
            className="btn-danger !px-3 !py-2 text-xs"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="p-3">
        <p className="text-sm font-medium truncate" title={file.name}>
          {file.name}
        </p>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-xs text-slate-400">{formatDate(file.createdTime)}</span>
          {file.size && <span className="text-xs text-slate-400">{formatBytes(file.size)}</span>}
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="card p-5 max-w-xs w-full text-center animate-pop">
            <p className="text-3xl mb-2">🗑️</p>
            <p className="font-semibold mb-1">Delete this file?</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 truncate">{file.name}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirming(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1">
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
