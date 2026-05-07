import 'dotenv/config';

const required = ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`[env] missing ${key} — set it in .env before ingest/query`);
  }
}

export const env = {
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
  openaiKey: process.env.OPENAI_API_KEY,
  embeddingModel: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
  chromaUrl: process.env.CHROMA_URL || 'http://localhost:8000',
  chromaCollection: process.env.CHROMA_COLLECTION || 'rag-demo',
  chunkSize: Number(process.env.CHUNK_SIZE || 1000),
  chunkOverlap: Number(process.env.CHUNK_OVERLAP || 200),
  topK: Number(process.env.TOP_K || 4),
  port: Number(process.env.PORT || 3000),
};
