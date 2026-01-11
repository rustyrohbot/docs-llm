import { cosineSimilarity } from "../lib/cosine.ts";

export interface EmbeddingChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    source: string;
    chunkIndex: number;
  };
}

export interface SearchResult {
  text: string;
  score: number;
  metadata: {
    source: string;
    chunkIndex: number;
  };
}

export class VectorSearch {
  private chunks: EmbeddingChunk[];

  constructor(chunks: EmbeddingChunk[]) {
    this.chunks = chunks;
  }

  search(queryEmbedding: number[], topK = 5): SearchResult[] {
    const scored = this.chunks.map((chunk) => ({
      text: chunk.text,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
      metadata: chunk.metadata,
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  static async load(embeddingsPath: string): Promise<VectorSearch> {
    const data = await Deno.readTextFile(embeddingsPath);
    const parsed = JSON.parse(data);
    return new VectorSearch(parsed.chunks);
  }
}
