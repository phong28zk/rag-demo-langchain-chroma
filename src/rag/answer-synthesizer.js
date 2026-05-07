import { ChatAnthropic } from '@langchain/anthropic';
import { env } from '../utils/env.js';

const SYSTEM_PROMPT = `You are a precise RAG assistant. Answer ONLY from the provided context.
If the context does not contain the answer, say "I don't have enough information in the provided documents."
Cite source filenames inline like [source: filename.pdf].`;

let _model = null;
function getModel() {
  if (_model) return _model;
  _model = new ChatAnthropic({
    apiKey: env.anthropicKey,
    model: env.anthropicModel,
    temperature: 0.1,
    maxTokens: 1024,
  });
  return _model;
}

export async function synthesizeAnswer(question, retrievedDocs) {
  const context = retrievedDocs
    .map((d, i) => `[${i + 1}] source=${d.metadata?.source ?? 'unknown'}\n${d.pageContent}`)
    .join('\n\n---\n\n');

  const model = getModel();
  const response = await model.invoke([
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `Context:\n${context}\n\nQuestion: ${question}` },
  ]);

  return {
    answer: response.content,
    sources: retrievedDocs.map((d) => ({
      source: d.metadata?.source ?? 'unknown',
      snippet: d.pageContent.slice(0, 200),
    })),
  };
}
