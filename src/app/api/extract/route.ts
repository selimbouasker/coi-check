import { extractCertificate } from "@/extraction/extractCertificate";
import { readPageImages } from "@/extraction/readPageImages";
import { errorResponse } from "../errorResponse";

export const maxDuration = 60;

/** Receives page images, returns the certificate read by the AI. Nothing is stored. */
export async function POST(request: Request): Promise<Response> {
  try {
    const form = await request.formData();
    const pages = await readPageImages(form.getAll("page"));
    return Response.json(await extractCertificate(pages));
  } catch (error) {
    return errorResponse(error);
  }
}
