#!/usr/bin/env node
// CLI ingest: node src/scripts/ingest.js <path-to-pdf>
import { loadPdf } from '../rag/pdf-loader.js';
import { chunkText } from '../rag/chunker.js';
import { addDocuments } from '../rag/vector-store.js';

const file = process.argv[2];
if (!file) {
  console.error('usage: node src/scripts/ingest.js <path-to-pdf>');
  process.exit(1);
}

const { text, metadata } = await loadPdf(file);
const docs = await chunkText(text, { ...metadata, source: file });
const count = await addDocuments(docs);
console.log(`ingested ${count} chunks from ${file}`);
