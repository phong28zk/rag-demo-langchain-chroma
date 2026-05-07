import { Chroma } from '@langchain/community/vectorstores/chroma';
import { OpenAIEmbeddings } from '@langchain/openai';
import { env } from '../utils/env.js';

let _store = null;

export function getEmbeddings() {
  return new OpenAIEmbeddings({
    apiKey: env.openaiKey,
    model: env.embeddingModel,
  });
}

export async function getVectorStore() {
  if (_store) return _store;
  _store = await Chroma.fromExistingCollection(getEmbeddings(), {
    collectionName: env.chromaCollection,
    url: env.chromaUrl,
  }).catch(async () => {
    return Chroma.fromTexts([], [], getEmbeddings(), {
      collectionName: env.chromaCollection,
      url: env.chromaUrl,
    });
  });
  return _store;
}

export async function addDocuments(docs) {
  const store = await getVectorStore();
  await store.addDocuments(docs);
  return docs.length;
}

export async function similaritySearch(query, k = env.topK) {
  const store = await getVectorStore();
  return store.similaritySearch(query, k);
}
