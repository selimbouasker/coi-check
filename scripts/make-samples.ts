/** Draws the sample certificates and their thumbnails into public/samples. Run with `pnpm samples`. */
import { writeFile } from "node:fs/promises";
import { drawCertificate } from "@/playground/drawCertificate";
import { imageToPdf } from "@/playground/imageToPdf";
import { encode, renderPaper } from "./renderPaper";
import { SAMPLES } from "./samples";

const OUTPUT_DIR = new URL("../public/samples/", import.meta.url);

for (const sample of SAMPLES) {
  const clean = await drawCertificate(sample);
  const pdf =
    sample.look === "clean" ? clean : await imageToPdf(encode(await renderPaper(clean, sample.look, 1980), "jpeg"));
  await writeFile(new URL(`${sample.fileName}.pdf`, OUTPUT_DIR), pdf);
  await writeFile(new URL(`${sample.fileName}.png`, OUTPUT_DIR), encode(await renderPaper(pdf, "clean", 660), "png"));
}
