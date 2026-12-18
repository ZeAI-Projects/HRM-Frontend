export interface AppraisalPdfInput {
  type: "Salary Revision" | "Promotion";
  appraisal: string;
  by: string;
  created: string;
  employeeName?: string;
  employeeId?: string;
}

function escapePdfText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7e]/g, " ");
}

export function getAppraisalPdfFilename(record: AppraisalPdfInput): string {
  const slug = `${record.type}-${record.appraisal}-${record.created}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `zeka-hrm-appraisal-${slug || "record"}.pdf`;
}

export interface PdfTextLine {
  text: string;
  x: number;
  y: number;
  font: "F1" | "F2";
  size: number;
}

export function buildPdfDocumentSource(lines: PdfTextLine[]): string {
  const streamCommands = [
    "0.44 0.22 0.87 rg",
    "56 716 483 2 re f",
    "0 0 0 rg",
    ...lines.map(
      (line) =>
        `BT /${line.font} ${line.size} Tf 1 0 0 1 ${line.x} ${line.y} Tm (${escapePdfText(line.text)}) Tj ET`,
    ),
  ].join("\n");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamCommands.length} >>\nstream\n${streamCommands}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return pdf;
}

export function buildPdfBlob(lines: PdfTextLine[]): Blob {
  return new Blob([buildPdfDocumentSource(lines)], {
    type: "application/pdf",
  });
}

export function buildAppraisalPdfSource(record: AppraisalPdfInput): string {
  const employeeName = record.employeeName ?? "John Doe";
  const employeeId = record.employeeId ?? "ZeAI001";
  const outcomeDetail =
    record.type === "Promotion"
      ? `Approved role advancement to ${record.appraisal}.`
      : `Approved salary revision of ${record.appraisal}.`;

  const lines: PdfTextLine[] = [
    { text: "ZEKA HRM", x: 56, y: 760, font: "F2", size: 20 },
    {
      text: "Employee Appraisal Summary Document",
      x: 56,
      y: 736,
      font: "F1",
      size: 12,
    },
    { text: "Employee Information", x: 56, y: 688, font: "F2", size: 13 },
    {
      text: `Employee Name: ${employeeName}`,
      x: 56,
      y: 666,
      font: "F1",
      size: 11,
    },
    {
      text: `Employee ID: ${employeeId}`,
      x: 56,
      y: 646,
      font: "F1",
      size: 11,
    },
    { text: "Appraisal Record Details", x: 56, y: 602, font: "F2", size: 13 },
    {
      text: `Appraisal Type: ${record.type}`,
      x: 56,
      y: 578,
      font: "F1",
      size: 11,
    },
    {
      text: `Appraisal: ${record.appraisal}`,
      x: 56,
      y: 558,
      font: "F1",
      size: 11,
    },
    {
      text: `Appraised By: ${record.by}`,
      x: 56,
      y: 538,
      font: "F1",
      size: 11,
    },
    {
      text: `Created At: ${record.created}`,
      x: 56,
      y: 518,
      font: "F1",
      size: 11,
    },
    { text: "Summary", x: 56, y: 472, font: "F2", size: 13 },
    { text: outcomeDetail, x: 56, y: 448, font: "F1", size: 11 },
    {
      text: `Issued for ${employeeName} (${employeeId}) by ${record.by} on ${record.created}.`,
      x: 56,
      y: 428,
      font: "F1",
      size: 10,
    },
  ];

  return buildPdfDocumentSource(lines);
}

export function buildAppraisalPdfBlob(record: AppraisalPdfInput): Blob {
  return new Blob([buildAppraisalPdfSource(record)], {
    type: "application/pdf",
  });
}

export function openAppraisalPdf(record: AppraisalPdfInput): string | null {
  if (typeof URL.createObjectURL !== "function") {
    return null;
  }
  const blob = buildAppraisalPdfBlob(record);
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}
