import { RecursiveCharacterTextSplitter } from '@langchain/core/text_splitter';
import { env } from '../utils/env.js';

export async function chunkText(text, metadata = {}) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: env.chunkSize,
    chunkOverlap: env.chunkOverlap,
  });
  return splitter.createDocuments([text], [metadata]);
}
