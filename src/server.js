import express from 'express';
import { env } from './utils/env.js';
import { ingestRouter } from './routes/ingest.js';
import { queryRouter } from './routes/query.js';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'rag-demo' }));
app.use('/ingest', ingestRouter);
app.use('/query', queryRouter);

app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  res.status(err.status || 500).json({ error: err.message || 'internal_error' });
});

app.listen(env.port, () => {
  console.log(`[rag-demo] listening on http://localhost:${env.port}`);
  console.log(`  POST /ingest/pdf   (multipart file)`);
  console.log(`  POST /ingest/text  { text, source? }`);
  console.log(`  POST /query        { question, topK? }`);
});
