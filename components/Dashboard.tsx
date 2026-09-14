"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/useToast";
import { api } from "@/lib/api-client";
import { DriveFile } from "@/lib/types";
import { avatarStyle } from "@/lib/ui-utils";
import Navbar from "./Navbar";
import FileUploader from "./FileUploader";
import FileGrid from "./FileGrid";
import StorageBar from "./StorageBar";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { currentPerson } = useAuth();
  const { push } = useToast();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const style = avatarStyle(currentPerson || "");

  const loadFiles = useCallback(async () => {
    if (!currentPerson) return;
    setLoading(true);
    try {
      const { files } = await api.listFiles(currentPerson);
      setFiles(files);
    } catch (err) {
      push(err instanceof Error ? err.message : "Couldn't load your files", "error");
    } finally {
      setLoading(false);
    }
  }, [currentPerson, push]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8 animate-fadeIn">
          <div
            className={`w-12 h-12 rounded-full ${style.bg} ${style.text} flex items-center justify-center font-display font-bold text-lg`}
          >
            {currentPerson?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">
              {greeting()}, {currentPerson} 👋
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your photos and files, safe and sound.
            </p>
          </div>
        </div>

        <div className="mb-6">
          <StorageBar />
        </div>

        <FileUploader onUploaded={(file) => setFiles((prev) => [file, ...prev])} />

        <FileGrid
          files={files}
          loading={loading}
          onFileDeleted={(fileId) => setFiles((prev) => prev.filter((f) => f.id !== fileId))}
        />
      </main>
    </div>
  );
}
