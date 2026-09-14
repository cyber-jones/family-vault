"use client";

import { useEffect, useRef, useState } from "react";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");

  useEffect(() => {
    startCamera();
    return stopCamera;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  async function startCamera() {
    setError("");
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setError("Could not access the camera. Check permissions and try again.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }

  function takePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setPhoto(canvas.toDataURL("image/jpeg", 0.92));
  }

  function retake() {
    setPhoto(null);
  }

  function confirm() {
    canvasRef.current?.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
        onCapture(file);
      },
      "image/jpeg",
      0.92
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-lg card bg-slate-950 border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <span className="text-white font-medium text-sm flex items-center gap-1.5">📷 Say cheese!</span>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">
            ×
          </button>
        </div>

        <div className="relative aspect-[3/4] bg-black flex items-center justify-center">
          {error && <p className="text-red-400 text-sm p-4 text-center">{error}</p>}
          {!error && !photo && (
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          )}
          {photo && <img src={photo} alt="Captured" className="w-full h-full object-cover" />}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="p-4 flex items-center justify-center gap-3">
          {!photo ? (
            <>
              <button
                onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
                className="btn-secondary"
                title="Flip camera"
              >
                🔄 Flip
              </button>
              <button onClick={takePhoto} disabled={!!error} className="btn-primary px-8">
                📸 Snap
              </button>
            </>
          ) : (
            <>
              <button onClick={retake} className="btn-secondary">
                Retake
              </button>
              <button onClick={confirm} className="btn-primary px-8">
                Use photo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
