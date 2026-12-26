import { MAX_PAGES, MAX_UPLOAD_BYTES } from "@/certificate/limits";

/** Thrown when the upload is refused. The message is shown to the user. */
export class InvalidUploadError extends Error {}

/** Checks the uploaded page images before they cost an AI call, and returns their bytes. */
export async function readPageImages(entries: FormDataEntryValue[]): Promise<Uint8Array[]> {
  const files = entries.filter((entry) => entry instanceof File);
  if (files.length === 0) throw new InvalidUploadError("Choose a PDF to check.");
  if (files.length > MAX_PAGES) throw new InvalidUploadError(`The limit is ${MAX_PAGES} pages.`);

  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  if (totalBytes > MAX_UPLOAD_BYTES) throw new InvalidUploadError("These pages are too heavy. Send fewer pages.");

  const images = await Promise.all(files.map(async (file) => new Uint8Array(await file.arrayBuffer())));
  if (!images.every(isJpeg)) throw new InvalidUploadError("These pages could not be read.");
  return images;
}

/** Every JPEG file starts with these three bytes. */
function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
