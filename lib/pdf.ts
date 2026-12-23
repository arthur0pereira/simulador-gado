// Monta o PDF no navegador. Carregado só quando o cliente pede o arquivo.
// A fonte padrão do PDF não tem setas nem símbolos como "✔": use só texto comum.
import { jsPDF } from "jspdf";
import { buildReport, type Row } from "./report.ts";
import type { Inputs } from "./simulator.ts";

const GREEN = [35, 100, 54] as const;
const INK = [22, 33, 27] as const;
const MUTED = [84, 90, 85] as const;
const LEFT = 16;
const RIGHT = 194;
const BOTTOM = 280;

export function createPdf(name: string, s: Inputs, date = new Date()) {
  const report = buildReport(s);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = 36;

  /** Abre outra página quando o que vem a seguir não cabe. */
  function room(height: number) {
    if (y + height <= BOTTOM) return;
    doc.addPage();
    y = 20;
  }

  function text(value: string, size: number, color: readonly [number, number, number] = INK, bold = false) {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(...color);
    const height = size * 0.45;
    for (const line of doc.splitTextToSize(value, RIGHT - LEFT) as string[]) {
      room(height);
      doc.text(line, LEFT, y);
      y += height;
    }
  }

  function title(value: string) {
    y += 5;
    room(16);
    text(value, 13, GREEN, true);
    y += 1;
  }

  function rows(list: Row[]) {
    doc.setFontSize(10);
    for (const [label, value] of list) {
      doc.setFont("helvetica", "normal");
      const labels = doc.splitTextToSize(label, 100) as string[];
      doc.setFont("helvetica", "bold");
      const values = doc.splitTextToSize(value, 72) as string[];
      const height = Math.max(labels.length, values.length) * 4.5 + 2;
      room(height);
      doc.setFont("helvetica", "normal").setTextColor(...MUTED).text(labels, LEFT, y);
      doc.setFont("helvetica", "bold").setTextColor(...INK).text(values, RIGHT, y, { align: "right" });
      doc.setDrawColor(225).line(LEFT, y + height - 4.5, RIGHT, y + height - 4.5);
      y += height;
    }
  }

  function table(head: string[], body: string[][]) {
    const columns = [LEFT, 100, 150, RIGHT];
    [head, ...body].forEach((cells, i) => {
      room(7);
      doc.setFont("helvetica", i ? "normal" : "bold").setFontSize(10).setTextColor(...INK);
      cells.forEach((cell, c) => doc.text(cell, columns[c], y, { align: c ? "right" : "left" }));
      y += 6;
    });
  }

  doc.setFillColor(...GREEN).rect(0, 0, 210, 24, "F");
  doc.setFont("helvetica", "bold").setFontSize(17).setTextColor(255).text("Arroba Real", LEFT, 15);
  doc.setFont("helvetica", "normal").setFontSize(10).text("Simulação de recria e engorda", RIGHT, 15, { align: "right" });

  text(name, 16, INK, true);
  text(`Gerado em ${date.toLocaleDateString("pt-BR")}`, 9, MUTED);
  y += 6;
  text(report.verdict, 12, report.profit < 0 ? [185, 28, 28] : GREEN, true);
  y += 4;
  text(report.total, 24, INK, true);
  for (const line of report.summary) text(line, 10);

  title("Números principais");
  rows(report.main);
  title("Custos por cabeça");
  rows(report.costs);
  title("Resultado por preço de venda");
  table(["Preço", "Por cabeça", "No lote", "Margem ao mês"], report.prices);
  title("Dados informados");
  rows(report.inputs);

  y += 6;
  text(
    "Os resultados são estimativas calculadas a partir dos dados informados. Confirme preços e impostos antes de decidir. Não é recomendação de investimento.",
    9,
    MUTED,
  );

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...MUTED);
    doc.text(`Página ${page} de ${pages}`, RIGHT, 290, { align: "right" });
  }
  return doc;
}

export function downloadPdf(name: string, s: Inputs, date?: Date) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  createPdf(name, s, date).save(`arroba-real-${slug || "simulacao"}.pdf`);
}
