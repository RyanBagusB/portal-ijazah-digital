const GATEWAY_URL = process.env.GATEWAY_URL;

export function formatFileSize(size) {
  const bytes = Number(size);

  if (!Number.isFinite(bytes) || bytes < 0) {
    return "Ukuran file belum tersedia";
  }

  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;

  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

export function normalizeFileUrl(url) {
  if (!url) return null;

  const cleanUrl = url.trim().replace(/\/$/, "");

  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    return cleanUrl;
  }

  return `https://${cleanUrl}`;
}

export function getDocumentFileName(document, student) {
  return document?.filename || `ijazah-${student?.student_number || "mahasiswa"}.pdf`;
}

export function getDocumentFileSize(document) {
  return document?.file_size || document?.size || document?.size_bytes || null;
}

export function getIPFSFileUrl(ipfsCid) {
  if (!GATEWAY_URL || !ipfsCid) return null;

  return `${normalizeFileUrl(GATEWAY_URL)}/ipfs/${ipfsCid}`;
}

export async function getIPFSFileSize(ipfsCid) {
  const fileUrl = getIPFSFileUrl(ipfsCid);

  if (!fileUrl) return null;

  try {
    const response = await fetch(fileUrl, { cache: "no-store" });

    if (!response.ok) return null;

    const contentLength = response.headers.get("content-length");

    if (contentLength) return Number(contentLength);

    const blob = await response.blob();

    return blob.size;
  } catch {
    return null;
  }
}

export function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}
