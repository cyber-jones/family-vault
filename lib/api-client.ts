import { DriveFile, MeResponse, StorageQuota } from "./types";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    headers:
      options.body instanceof FormData
        ? undefined
        : { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    let message = "Something went wrong";
    try {
      const data = await res.json();
      message = data.error || message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  return undefined as unknown as T;
}

export const api = {
  login: (person: string, password: string) =>
    request<{ ok: true }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ person, password }),
    }),
  logout: () => request<{ ok: true }>("/api/auth/logout", { method: "POST" }),
  me: () => request<MeResponse>("/api/auth/me"),

  listFiles: (person: string) =>
    request<{ files: DriveFile[] }>(`/api/drive/files?person=${encodeURIComponent(person)}`),

  uploadFile: (person: string, file: File, onProgress?: (pct: number) => void) =>
    new Promise<{ file: DriveFile }>((resolve, reject) => {
      const form = new FormData();
      form.append("person", person);
      form.append("file", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/drive/upload");
      xhr.withCredentials = true;

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) resolve(data);
          else reject(new Error(data.error || "Upload failed"));
        } catch {
          reject(new Error("Upload failed"));
        }
      };
      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(form);
    }),

  downloadUrl: (person: string, fileId: string) =>
    `/api/drive/download/${fileId}?person=${encodeURIComponent(person)}`,

  deleteFile: (person: string, fileId: string) =>
    request<{ ok: true }>(`/api/drive/files/${fileId}?person=${encodeURIComponent(person)}`, {
      method: "DELETE",
    }),

  storage: () => request<{ quota: StorageQuota }>("/api/drive/storage"),
};
