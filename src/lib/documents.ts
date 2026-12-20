export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

export const ALLOWED_DOCUMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "txt",
  "png",
  "jpg",
  "jpeg",
] as const;

export function documentExtension(filename: string) {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1) ?? "" : "";
}

export function isAllowedDocument(filename: string, size: number) {
  return (
    size > 0 &&
    size <= MAX_DOCUMENT_BYTES &&
    ALLOWED_DOCUMENT_EXTENSIONS.includes(
      documentExtension(filename) as (typeof ALLOWED_DOCUMENT_EXTENSIONS)[number],
    )
  );
}

export function downloadFilename(filename: string) {
  return filename.replace(/["\\\r\n]/g, "_");
}
