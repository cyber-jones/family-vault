export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime: string;
  thumbnailLink?: string;
  iconLink?: string;
  webViewLink?: string;
}

export interface StorageQuota {
  limit?: string;
  usage?: string;
  usageInDrive?: string;
}

export interface MeResponse {
  authenticated: boolean;
  familyMembers: string[];
  person: string | null;
}
