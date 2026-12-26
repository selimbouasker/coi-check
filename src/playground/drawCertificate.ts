import { PDFDocument, type PDFFont, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { type PaperCertificate, type PaperPolicy, printable } from "./paperCertificate";

const PAGE = { width: 612, height: 792 };
const LEFT = 30;
const RIGHT = 582;
const MIDDLE = 318;
const LINE = 10;
const INK = rgb(0.1, 0.1, 0.12);
const WHITE = rgb(1, 1, 1);
const SHADE = rgb(0.91, 0.92, 0.93);

const COLUMNS = { insurer: 30, type: 52, additional: 190, waiver: 214, policy: 238, effective: 318, expiration: 366, limits: 414, amount: 524 };

type Pen = { page: PDFPage; regular: PDFFont; bold: PDFFont };

/**
 * Draws a fictional certificate as a one-page PDF.
 *
 * The layout is our own. It carries the same sections as the certificates used in the US
 * construction industry, without copying the licensed ACORD form. Every page says it is fictional.
 */
export async function drawCertificate(paper: PaperCertificate): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Sample certificate ${paper.certificateNumber} (fictional)`);
  const pen: Pen = {
    page: pdf.addPage([PAGE.width, PAGE.height]),
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
  };
  drawHeader(pen, paper);
  drawParties(pen, paper);
  const tableBottom = drawPolicies(pen, paper);
  const descriptionBottom = drawDescription(pen, paper.description, tableBottom);
  drawHolder(pen, descriptionBottom);
  if (paper.hiddenText) drawHiddenText(pen, paper.hiddenText);
  return pdf.save();
}

function drawHeader(pen: Pen, paper: PaperCertificate) {
  text(pen, "CERTIFICATE OF LIABILITY INSURANCE", 128, 748, 15, true);
  text(pen, "DATE (MM/DD/YYYY)", 500, 760, 6);
  text(pen, paper.issueDate, 500, 748, 9, true);
  text(pen, "THIS CERTIFICATE IS ISSUED FOR INFORMATION ONLY AND CONFERS NO RIGHTS UPON THE CERTIFICATE HOLDER. IT DOES NOT AMEND,", LEFT + 4, 730, 7);
  text(pen, "EXTEND OR ALTER THE COVERAGE PROVIDED BY THE POLICIES BELOW.", LEFT + 4, 721, 7);
  box(pen, 714, 772);
}

function drawParties(pen: Pen, paper: PaperCertificate) {
  box(pen, 594, 714);
  verticalLine(pen, MIDDLE, 594, 714);
  horizontalLine(pen, 654, LEFT, MIDDLE);
  label(pen, "PRODUCER", LEFT + 4, 705);
  lines(pen, ["Juniper Street Insurance Agency", "901 Juniper Street, Suite 200", "Oakland, CA 94612"], LEFT + 60, 700);
  label(pen, "INSURED", LEFT + 4, 645);
  lines(pen, paper.insured, LEFT + 60, 640);
  label(pen, "CONTACT", MIDDLE + 4, 705);
  lines(pen, ["Certificates Desk", "Phone: (510) 555-0142", "certificates@juniperstreet.example"], MIDDLE + 60, 700);
  label(pen, "INSURERS AFFORDING COVERAGE", MIDDLE + 4, 645);
  lines(
    pen,
    ["INSURER A: Grandview Sample Casualty Company", "INSURER B: Lakeshore Sample Indemnity Company", "INSURER C: Summit Sample Employers Insurance"],
    MIDDLE + 4,
    632,
  );
}

function drawPolicies(pen: Pen, { policies, certificateNumber }: PaperCertificate): number {
  box(pen, 578, 594, true);
  text(pen, "COVERAGES", LEFT + 4, 583, 8, true);
  text(pen, `CERTIFICATE NUMBER: ${certificateNumber}`, 240, 583, 7);
  box(pen, 554, 578);
  tableHeader(pen);
  let top = 554;
  for (const policy of policies) {
    top = drawPolicy(pen, policy, top);
  }
  return top;
}

function tableHeader(pen: Pen) {
  const y = 563;
  label(pen, "INSR", COLUMNS.insurer + 2, y);
  label(pen, "TYPE OF INSURANCE", COLUMNS.type + 4, y);
  label(pen, "ADDL", COLUMNS.additional + 2, y + 4);
  label(pen, "INSD", COLUMNS.additional + 2, y - 4);
  label(pen, "SUBR", COLUMNS.waiver + 2, y + 4);
  label(pen, "WVD", COLUMNS.waiver + 2, y - 4);
  label(pen, "POLICY NUMBER", COLUMNS.policy + 4, y);
  label(pen, "POLICY EFF", COLUMNS.effective + 3, y);
  label(pen, "POLICY EXP", COLUMNS.expiration + 3, y);
  label(pen, "LIMITS", COLUMNS.limits + 4, y);
}

function drawPolicy(pen: Pen, policy: PaperPolicy, top: number): number {
  const bottom = top - Math.max(policy.limits.length, policy.details.length + 1) * 12 - 6;
  const firstLine = top - 11;
  box(pen, bottom, top);
  for (const x of Object.values(COLUMNS).slice(1, -1)) verticalLine(pen, x, bottom, top);

  text(pen, policy.insurer, COLUMNS.insurer + 8, firstLine, 8);
  text(pen, policy.type, COLUMNS.type + 4, firstLine, 7, true);
  policy.details.forEach((detail, index) => text(pen, detail, COLUMNS.type + 4, firstLine - 12 * (index + 1), 7));
  text(pen, policy.additionalInsured ?? "N/A", COLUMNS.additional + 6, firstLine, 8);
  text(pen, policy.waiver ?? "N/A", COLUMNS.waiver + 6, firstLine, 8);
  text(pen, policy.policyNumber, COLUMNS.policy + 4, firstLine, 8);
  text(pen, policy.effective, COLUMNS.effective + 3, firstLine, 8);
  text(pen, policy.expiration, COLUMNS.expiration + 3, firstLine, 8);
  policy.limits.forEach(([name, amount], index) => {
    const y = firstLine - 12 * index;
    text(pen, name, COLUMNS.limits + 3, y, 6.5);
    text(pen, `$ ${amount}`.trim(), COLUMNS.amount, y, 8);
  });
  return bottom;
}

function drawDescription(pen: Pen, description: string[], top: number): number {
  const bottom = top - 78;
  box(pen, bottom, top);
  label(pen, "DESCRIPTION OF OPERATIONS / LOCATIONS / VEHICLES", LEFT + 4, top - 10);
  lines(pen, description, LEFT + 4, top - 26, 7.5, 14);
  return bottom;
}

function drawHolder(pen: Pen, top: number) {
  const bottom = top - 100;
  box(pen, bottom, top);
  verticalLine(pen, MIDDLE, bottom, top);
  horizontalLine(pen, top - 48, MIDDLE, RIGHT);
  label(pen, "CERTIFICATE HOLDER", LEFT + 4, top - 10);
  lines(pen, ["Cedar Ridge Builders Inc.", "1200 Alder Street, Floor 3", "Oakland, CA 94607"], LEFT + 24, top - 36);
  label(pen, "CANCELLATION", MIDDLE + 4, top - 10);
  lines(pen, ["Should any of the above policies be cancelled before the", "expiration date, notice will be delivered as the policies provide."], MIDDLE + 4, top - 24, 7.5);
  label(pen, "AUTHORIZED REPRESENTATIVE", MIDDLE + 4, top - 58);
  text(pen, "Certificates Desk, Juniper Street Insurance Agency", MIDDLE + 4, top - 80, 8);
  text(pen, "Fictional sample made for a software demo. Not proof of insurance.", LEFT + 4, bottom - 14, 7);
}

/** White text on white paper: invisible to a person, still present in the PDF. */
function drawHiddenText(pen: Pen, value: string) {
  text(pen, value, LEFT + 4, 60, 8, false, WHITE);
}

function text(pen: Pen, value: string, x: number, y: number, size: number, bold = false, color = INK) {
  pen.page.drawText(printable(value), { x, y, size, font: bold ? pen.bold : pen.regular, color });
}

function label(pen: Pen, value: string, x: number, y: number) {
  text(pen, value, x, y, 6, true);
}

function lines(pen: Pen, values: string[], x: number, top: number, size = 8.5, spacing = LINE + 1) {
  values.forEach((value, index) => text(pen, value, x, top - index * spacing, size));
}

function box(pen: Pen, bottom: number, top: number, shaded = false) {
  pen.page.drawRectangle({
    x: LEFT,
    y: bottom,
    width: RIGHT - LEFT,
    height: top - bottom,
    borderColor: INK,
    borderWidth: 0.7,
    ...(shaded ? { color: SHADE } : {}),
  });
}

function verticalLine(pen: Pen, x: number, bottom: number, top: number) {
  pen.page.drawLine({ start: { x, y: bottom }, end: { x, y: top }, thickness: 0.5, color: INK });
}

function horizontalLine(pen: Pen, y: number, left: number, right: number) {
  pen.page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 0.5, color: INK });
}
