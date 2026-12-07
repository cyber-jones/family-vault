import { google, drive_v3 } from "googleapis";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { getFamilyMembers } from "./auth";

const FOLDER_MIME = "application/vnd.google-apps.folder";

// In-memory cache: personName -> Drive folder ID. Cleared on server restart /
// cold start. Avoids a lookup round-trip on every request.
const folderCache = new Map<string, string>();

class HttpError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

function loadCredentials() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new HttpError(
      "GOOGLE_SERVICE_ACCOUNT_JSON is not set. Paste your service-account JSON (or a file path in local dev) into .env.example.",
      500,
    );
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const credentials = JSON.parse(trimmed);
      return normalizeCredentials(credentials);
    } catch {
      throw new HttpError(
        "GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the complete service-account JSON.",
        500,
      );
    }
  }
  const keyPath = path.resolve(trimmed);
  if (!fs.existsSync(keyPath)) {
    throw new HttpError(
      `Service account key file not found at ${keyPath}`,
      500,
    );
  }
  try {
    return normalizeCredentials(JSON.parse(fs.readFileSync(keyPath, "utf-8")));
  } catch {
    throw new HttpError(
      "The Google service-account key file is not valid JSON.",
      500,
    );
  }
}

function normalizeCredentials(credentials: Record<string, unknown>) {
  const privateKey = credentials.private_key;
  if (typeof privateKey === "string") {
    credentials.private_key = privateKey
      .replace("-----BEGINPRIVATEKEY-----", "-----BEGIN PRIVATE KEY-----")
      .replace("-----ENDPRIVATEKEY-----", "-----END PRIVATE KEY-----");
  }
  if (
    typeof credentials.client_email !== "string" ||
    typeof credentials.private_key !== "string"
  ) {
    throw new HttpError(
      "GOOGLE_SERVICE_ACCOUNT_JSON must include client_email and private_key.",
      500,
    );
  }
  return credentials;
}

function driveClient(): drive_v3.Drive {
  const oauthValues = [
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    process.env.GOOGLE_OAUTH_REFRESH_TOKEN,
  ];
  const oauthConfigured = oauthValues.some((value) => value?.trim());

  if (oauthConfigured) {
    if (oauthValues.some((value) => !value?.trim())) {
      throw new HttpError(
        "GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, and GOOGLE_OAUTH_REFRESH_TOKEN must all be set.",
        500,
      );
    }

    const oauth = new google.auth.OAuth2(
      process.env.GOOGLE_OAUTH_CLIENT_ID,
      process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    );
    oauth.setCredentials({
      refresh_token: process.env.GOOGLE_OAUTH_REFRESH_TOKEN,
    });
    return google.drive({ version: "v3", auth: oauth });
  }

  const auth = new google.auth.GoogleAuth({
    credentials: loadCredentials(),
    scopes: ["https://www.googleapis.com/auth/drive"],
  });
  return google.drive({ version: "v3", auth });
}

function assertKnownPerson(person: string) {
  if (!getFamilyMembers().includes(person)) {
    throw new HttpError(`Unknown family member: ${person}`, 400);
  }
}

function escapeQuery(str: string) {
  return str.replace(/'/g, "\\'");
}

/** Find (or create, on first use) a person's subfolder under the root folder. */
export async function getPersonFolderId(person: string): Promise<string> {
  assertKnownPerson(person);
  const cached = folderCache.get(person);
  if (cached) return cached;

  const drive = driveClient();
  const root = process.env.DRIVE_ROOT_FOLDER_ID;
  if (!root) throw new HttpError("DRIVE_ROOT_FOLDER_ID is not set", 500);

  const existing = await drive.files.list({
    q: `'${root}' in parents and name = '${escapeQuery(person)}' and mimeType = '${FOLDER_MIME}' and trashed = false`,
    fields: "files(id, name)",
    spaces: "drive",
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });

  let folderId: string;
  if (existing.data.files?.length) {
    folderId = existing.data.files[0].id as string;
  } else {
    const created = await drive.files.create({
      requestBody: { name: person, mimeType: FOLDER_MIME, parents: [root] },
      fields: "id",
      supportsAllDrives: true,
    });
    folderId = created.data.id as string;
  }

  folderCache.set(person, folderId);
  return folderId;
}

export async function listFiles(person: string) {
  const folderId = await getPersonFolderId(person);
  const drive = driveClient();

  const result = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields:
      "files(id, name, mimeType, size, createdTime, thumbnailLink, iconLink, webViewLink)",
    orderBy: "createdTime desc",
    pageSize: 200,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });

  return result.data.files || [];
}

export async function uploadFile(
  person: string,
  file: { name: string; type: string; buffer: Buffer },
) {
  const folderId = await getPersonFolderId(person);
  const drive = driveClient();

  const result = await drive.files.create({
    requestBody: { name: file.name, parents: [folderId] },
    media: { mimeType: file.type, body: Readable.from(file.buffer) },
    fields:
      "id, name, mimeType, size, createdTime, thumbnailLink, iconLink, webViewLink",
    supportsAllDrives: true,
  });

  return result.data;
}

export async function getFileStream(person: string, fileId: string) {
  const folderId = await getPersonFolderId(person);
  const drive = driveClient();

  const meta = await drive.files.get({
    fileId,
    fields: "id, name, mimeType, parents",
    supportsAllDrives: true,
  });
  if (!meta.data.parents?.includes(folderId)) {
    throw new HttpError("File does not belong to this person's folder", 403);
  }

  const fileStream = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "stream" },
  );

  return {
    stream: fileStream.data as NodeJS.ReadableStream,
    name: meta.data.name as string,
    mimeType: meta.data.mimeType as string,
  };
}

export async function deleteFile(person: string, fileId: string) {
  const folderId = await getPersonFolderId(person);
  const drive = driveClient();

  const meta = await drive.files.get({
    fileId,
    fields: "parents",
    supportsAllDrives: true,
  });
  if (!meta.data.parents?.includes(folderId)) {
    throw new HttpError("File does not belong to this person's folder", 403);
  }

  await drive.files.delete({ fileId, supportsAllDrives: true });
}

export async function getStorageUsage() {
  const drive = driveClient();
  const about = await drive.about.get({ fields: "storageQuota" });
  return about.data.storageQuota;
}

export { HttpError };
