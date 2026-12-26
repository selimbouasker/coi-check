export const MAX_FILE_BYTES = 4 * 1024 * 1024;

/** Thrown when the uploaded file is refused. The message is shown to the user. */
export class InvalidUploadError extends Error {}

/** Checks the uploaded file and returns its bytes. */
export async function readUpload(file: FormDataEntryValue | null): Promise<Uint8Array> {
  if (!(file instanceof File)) throw new InvalidUploadError("Choose a PDF to check.");
  if (file.size > MAX_FILE_BYTES) throw new InvalidUploadError("This file is over 4 MB. Try a smaller PDF.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!startsLikePdf(bytes)) throw new InvalidUploadError("This file is not a PDF.");
  return bytes;
}

function startsLikePdf(bytes: Uint8Array): boolean {
  return new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-";
}
