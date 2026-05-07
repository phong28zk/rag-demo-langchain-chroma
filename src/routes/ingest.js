import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { loadPdf } from '../rag/pdf-loader.js';
import { chunkText } from '../rag/chunker.js';
import { addDocuments } from '../rag/vector-store.js';

const upload = multer({ dest: 'data/uploads/' });
export const ingestRouter = Router();

ingestRouter.post('/pdf', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file required' });
    const { text, metadata } = await loadPdf(req.file.path);
    const docs = await chunkText(text, { ...metadata, source: req.file.originalname });
    const count = await addDocuments(docs);
    res.json({ ok: true, chunks: count, source: req.file.originalname });
  } catch (err) {
    next(err);
  }
});

const TextSchema = z.object({ text: z.string().min(1), source: z.string().default('inline') });
ingestRouter.post('/text', async (req, res, next) => {
  try {
    const { text, source } = TextSchema.parse(req.body);
    const docs = await chunkText(text, { source });
    const count = await addDocuments(docs);
    res.json({ ok: true, chunks: count, source });
  } catch (err) {
    next(err);
  }
});
