import { toast } from "sonner";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const ALLOWED_DOCUMENT_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

export interface UploadedFile {
  file: File;
  preview?: string;
  progress: number;
  error?: string;
}

export async function validateFile(
  file: File,
  type: "image" | "video" | "document"
): Promise<{ valid: boolean; error?: string }> {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `File size exceeds 10MB limit` };
  }

  // Check file type
  const allowedTypes =
    type === "image"
      ? ALLOWED_IMAGE_TYPES
      : type === "video"
      ? ALLOWED_VIDEO_TYPES
      : ALLOWED_DOCUMENT_TYPES;

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: `Invalid file type for ${type}` };
  }

  return { valid: true };
}

export async function uploadFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<{ url: string; key: string } | null> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress > 90) progress = 90;
      onProgress?.(progress);
    }, 200);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    clearInterval(interval);

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    const data = await response.json();
    onProgress?.(100);

    return data;
  } catch (error) {
    toast.error("File upload failed");
    return null;
  }
}

export function getFilePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
