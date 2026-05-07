import fs from 'node:fs/promises';
import pdfParse from 'pdf-parse';

export async function loadPdf(filePath) {
  const buffer = await fs.readFile(filePath);
  const parsed = await pdfParse(buffer);
  return {
    text: parsed.text,
    metadata: { source: filePath, pages: parsed.numpages },
  };
}
