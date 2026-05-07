import { Router } from 'express';
import { z } from 'zod';
import { similaritySearch } from '../rag/vector-store.js';
import { synthesizeAnswer } from '../rag/answer-synthesizer.js';

export const queryRouter = Router();

const QuerySchema = z.object({
  question: z.string().min(1),
  topK: z.number().int().positive().max(20).optional(),
});

queryRouter.post('/', async (req, res, next) => {
  try {
    const { question, topK } = QuerySchema.parse(req.body);
    const docs = await similaritySearch(question, topK);
    if (docs.length === 0) {
      return res.json({
        answer: 'No documents indexed yet. Ingest something first via POST /ingest/pdf.',
        sources: [],
      });
    }
    const result = await synthesizeAnswer(question, docs);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
