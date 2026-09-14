"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/useToast";
import { DriveFile } from "@/lib/types";
import CameraCapture from "./CameraCapture";

const ACCEPTED = "image/*,application/pdf";

interface UploadItem {
  id: string;
  name: string;
  progress: number;
}

export default function FileUploader({ onUploaded }: { onUploaded?: (file: DriveFile) => void }) {
  const { currentPerson } = useAuth();
  const { push } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);

  async function uploadOne(file: File) {
    if (!currentPerson) return;
    const id = `${file.name}-${Date.now()}-${Math.random()}`;
    setUploads((u) => [...u, { id, name: file.name, progress: 0 }]);

    try {
      const { file: uploaded } = await api.uploadFile(currentPerson, file, (progress) => {
        setUploads((u) => u.map((item) => (item.id === id ? { ...item, progress } : item)));
      });
      push(`Uploaded "${file.name}" 🎉`);
      onUploaded?.(uploaded);
    } catch (err) {
      push(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploads((u) => u.filter((item) => item.id !== id));
    }
  }

  function handleFiles(fileList: FileList) {
    const files = Array.from(fileList);
    const valid = files.filter((f) => f.type.startsWith("image/") || f.type === "application/pdf");
    if (files.length - valid.length > 0) push("Only images and PDFs are allowed", "error");
    valid.forEach(uploadOne);
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`card border-dashed border-2 p-8 sm:p-10 text-center transition-colors ${
          dragging ? "border-warm-400 bg-warm-50 dark:bg-warm-950/20" : "border-warm-200 dark:border-slate-700"
        }`}
      >
        <p className="text-4xl mb-2">📤</p>
        <p className="font-display font-semibold text-lg mb-1">Add a photo or file</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
          Drag & drop here, snap a photo, or choose from your device
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button className="btn-primary" onClick={() => setCameraOpen(true)}>
            📷 Use camera
          </button>
          <button className="btn-secondary" onClick={() => inputRef.current?.click()}>
            📁 Choose file
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {uploads.length > 0 && (
        <div className="mt-3 space-y-2">
          {uploads.map((u) => (
            <div key={u.id} className="card px-4 py-2.5">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="truncate">{u.name}</span>
                <span className="text-slate-400">{u.progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-warm-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-warm-600 transition-all duration-150"
                  style={{ width: `${u.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {cameraOpen && (
        <CameraCapture
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => {
            setCameraOpen(false);
            uploadOne(file);
          }}
        />
      )}
    </div>
  );
}
