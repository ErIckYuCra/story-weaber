import PDFDocument from "pdfkit";

const SEP = "=".repeat(60);
const SUBSEP = "-".repeat(60);

// Convierte el texto plano que ya genera `exportStoryOutline` (que usa
// `SEP`/`SUBSEP` como marcadores de sección/subsección) en un PDF con
// jerarquía visual, reutilizando la misma estructura en vez de duplicar la
// lógica de armado del contenido.
export function renderOutlinePdf(text: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, autoFirstPage: true });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const lines = text.split("\n");
    let i = 0;

    doc.font("Helvetica-Bold").fontSize(20).fillColor("#1c1917").text(lines[i] ?? "", { align: "center" });
    i++;
    if (lines[i] && lines[i] !== "") {
      doc.moveDown(0.3);
      doc.font("Helvetica-Oblique").fontSize(11).fillColor("#57534e").text(lines[i], { align: "center" });
      i++;
    }
    doc.moveDown(1);
    doc.font("Helvetica").fontSize(10.5).fillColor("#1c1917");

    for (; i < lines.length; i++) {
      const line = lines[i];

      if (line === SEP) {
        const heading = lines[i + 1] ?? "";
        i += lines[i + 2] === SEP ? 2 : 1;
        doc.moveDown(1);
        doc.font("Helvetica-Bold").fontSize(15).fillColor("#c2410c").text(heading);
        doc.moveDown(0.4);
        doc.font("Helvetica").fontSize(10.5).fillColor("#1c1917");
        continue;
      }

      if (line === SUBSEP) {
        doc.moveDown(0.3);
        const y = doc.y;
        doc
          .moveTo(doc.page.margins.left, y)
          .lineTo(doc.page.width - doc.page.margins.right, y)
          .lineWidth(0.5)
          .strokeColor("#d6d3d1")
          .stroke();
        doc.moveDown(0.3);
        continue;
      }

      if (line === "") {
        doc.moveDown(0.5);
        continue;
      }

      const leadingSpaces = line.match(/^ */)?.[0].length ?? 0;
      const isActHeading = /^ACTO: /.test(line) || line === "SIN ACTO ASIGNADO";
      if (isActHeading) {
        doc.font("Helvetica-Bold").fontSize(12).fillColor("#1c1917").text(line);
        doc.font("Helvetica").fontSize(10.5).fillColor("#1c1917");
        continue;
      }
      doc.text(line.trimStart(), { indent: Math.min(leadingSpaces, 8) * 5 });
    }

    doc.end();
  });
}
