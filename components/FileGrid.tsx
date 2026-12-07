"use client";

import { useMemo, useState } from "react";
import { DriveFile } from "@/lib/types";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/useToast";
import FileCard from "./FileCard";

interface FileGridProps {
  files: DriveFile[];
  loading: boolean;
  onFileDeleted: (fileId: string) => void;
}

export default function FileGrid({ files, loading, onFileDeleted }: FileGridProps) {
  const { currentPerson } = useAuth();
  const { push } = useToast();
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase())),
    [files, search]
  );

  async function handleDelete(fileId: string, name: string) {
    if (!currentPerson) return;
    try {
      await api.deleteFile(currentPerson, fileId);
      onFileDeleted(fileId);
      push(`Deleted "${name}"`);
    } catch (err) {
      push(err instanceof Error ? err.message : "Couldn't delete file", "error");
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square card animate-pulse bg-warm-50 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="card p-12 text-center mt-6 animate-fadeIn">
        <p className="text-5xl mb-3">🗂️</p>
        <p className="font-display font-semibold text-lg mb-1">Nothing here yet</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Snap a photo or upload your first file to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="font-display font-semibold text-lg">
          Your files <span className="text-slate-400 font-normal text-sm">({files.length})</span>
        </h2>
        <input
          type="search"
          placeholder="Search files…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input !py-2 max-w-[180px] sm:max-w-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-10">No files match &quot;{search}&quot;</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              downloadUrl={currentPerson ? api.downloadUrl(currentPerson, file.id) : "#"}
              onDelete={() => handleDelete(file.id, file.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
