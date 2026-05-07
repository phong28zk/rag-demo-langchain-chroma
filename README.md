# RAG Demo — LangChain + ChromaDB + Anthropic Claude

Production-style Retrieval-Augmented Generation service. Ingest PDFs (or raw text), chunk, embed, and query with grounded answers from Claude.

> [!IMPORTANT]
> Stack: **Node.js 20+**, **Express**, **LangChain.js**, **ChromaDB** (vector store), **OpenAI embeddings** (`text-embedding-3-small`), **Anthropic Claude** (`claude-sonnet-4-6`) for synthesis.

## Why this exists

A minimal but realistic RAG pipeline you can run locally in 5 minutes. Chosen over toy "100-line script" demos because real RAG needs: clean separation between ingest / store / retrieve / synthesize, a persistent vector DB, source citation, and an HTTP surface that fits into any backend.

## Architecture

```mermaid
flowchart LR
    A[PDF / Text] -->|POST /ingest| B[pdf-parse]
    B --> C[Recursive Chunker<br/>1000 / 200]
    C --> D[OpenAI Embeddings<br/>text-embedding-3-small]
    D --> E[(ChromaDB)]

    Q[User Question] -->|POST /query| F[Embed query]
    F --> G[Top-K similarity search]
    E --> G
    G --> H[Claude Sonnet 4.6<br/>synthesize + cite]
    H --> R[Answer + Sources]
```

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Runtime | Node.js 20+ (ESM) | Native `--watch`, top-level await |
| HTTP | Express 4 | Smallest viable surface |
| Orchestration | LangChain.js | Splitter + vector store abstractions |
| Vector DB | ChromaDB (Docker) | Persistent, simple, free |
| Embeddings | OpenAI `text-embedding-3-small` | 1536 dims, cheap, strong baseline |
| Synthesis | Anthropic `claude-sonnet-4-6` | Long context, low hallucination on cited RAG |
| Validation | Zod | Boundary input validation |
| Upload | Multer | PDF multipart |

## Quickstart

```bash
# 1. install
pnpm install   # or: npm install

# 2. configure
cp .env.example .env
# edit .env — set ANTHROPIC_API_KEY and OPENAI_API_KEY

# 3. start vector DB
pnpm chroma:up

# 4. start API
pnpm dev
```

## API

### `POST /ingest/pdf`

Multipart upload. Field name `file`.

```bash
curl -F "file=@whitepaper.pdf" http://localhost:3000/ingest/pdf
# → { ok: true, chunks: 47, source: "whitepaper.pdf" }
```

### `POST /ingest/text`

```bash
curl -X POST http://localhost:3000/ingest/text \
  -H 'content-type: application/json' \
  -d '{"text":"Your raw text...","source":"notes.md"}'
```

### `POST /query`

```bash
curl -X POST http://localhost:3000/query \
  -H 'content-type: application/json' \
  -d '{"question":"What is the proposed architecture?","topK":4}'
```

Response:

```json
{
  "answer": "The architecture uses a 3-tier RAG pipeline... [source: whitepaper.pdf]",
  "sources": [
    { "source": "whitepaper.pdf", "snippet": "..." }
  ]
}
```

### `GET /health`

Liveness probe.

## Project structure

```
src/
├── server.js                   # Express bootstrap, routes mount
├── routes/
│   ├── ingest.js               # POST /ingest/pdf, /ingest/text
│   └── query.js                # POST /query
├── rag/
│   ├── pdf-loader.js           # pdf-parse → text + metadata
│   ├── chunker.js              # RecursiveCharacterTextSplitter
│   ├── vector-store.js         # Chroma client + add/search
│   └── answer-synthesizer.js   # Claude prompt + citation
├── scripts/
│   └── ingest.js               # CLI: node src/scripts/ingest.js file.pdf
└── utils/
    └── env.js                  # dotenv + defaults
```

## RAG pipeline — what actually happens

1. **Ingest** — Upload PDF → `pdf-parse` extracts text → `RecursiveCharacterTextSplitter` (chunk 1000, overlap 200) → OpenAI embeddings → Chroma `addDocuments`.
2. **Query** — Question embedded with same model → Chroma similarity search (cosine, top-K=4) → retrieved chunks + question fed to Claude with strict system prompt.
3. **Synthesis** — Claude is instructed to answer **only** from context and cite sources inline. If context is insufficient, it says so instead of hallucinating.

## Tuning knobs (`.env`)

| Var | Default | Effect |
| --- | --- | --- |
| `CHUNK_SIZE` | 1000 | Larger = more context per chunk, fewer chunks |
| `CHUNK_OVERLAP` | 200 | Reduces edge-of-chunk semantic loss |
| `TOP_K` | 4 | More chunks = richer answer, more tokens |
| `EMBEDDING_MODEL` | `text-embedding-3-small` | Switch to `-large` for higher quality |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Use `claude-opus-4-7` for hard reasoning |

## What's not in scope

- Auth (add JWT middleware on routes)
- Multi-tenant collections (parameterize `chromaCollection`)
- Reranking (add Cohere/BGE reranker between retrieve and synthesize)
- Hybrid search (BM25 + vector) — Chroma supports it via filters
- Streaming responses — wire `model.stream()` to SSE

## License

MIT — see [LICENSE](./LICENSE).

---

Built by **[Tran Phong](https://github.com/phong28zk)** as a working baseline for RAG over enterprise docs.
