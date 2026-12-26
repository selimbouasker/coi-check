import { PDFDocument } from "pdf-lib";

export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_PAGES = 10;

/** Thrown when the uploaded file is refused. The message is shown to the user. */
export class InvalidUploadError extends Error {}

/** Checks the uploaded file before it costs an AI call, and returns its bytes. */
export async function readUpload(file: FormDataEntryValue | null): Promise<Uint8Array> {
  if (!(file instanceof File)) throw new InvalidUploadError("Choose a PDF to check.");
  if (file.size > MAX_FILE_BYTES) throw new InvalidUploadError("This file is over 4 MB. Try a smaller PDF.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const pageCount = await countPages(bytes);
  if (pageCount > MAX_PAGES) {
    throw new InvalidUploadError(`This PDF has ${pageCount} pages. The limit is ${MAX_PAGES}.`);
  }
  return bytes;
}

async function countPages(bytes: Uint8Array): Promise<number> {
  try {
    return (await PDFDocument.load(bytes)).getPageCount();
  } catch {
    throw new InvalidUploadError("This file is not a readable PDF, or it is password protected.");
  }
}
