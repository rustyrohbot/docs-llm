import { GraniteClient } from "./granite-client.ts";
import { VectorSearch } from "./vector-search.ts";

export class RAGService {
  constructor(
    private granite: GraniteClient,
    private vectorSearch: VectorSearch
  ) {}

  async answerQuestion(question: string): Promise<string> {
    // Generate embedding for the question
    const questionEmbedding = await this.granite.generateEmbedding(question);

    // Retrieve relevant chunks
    const results = this.vectorSearch.search(questionEmbedding, 5);

    // Build context from retrieved chunks
    const context = results
      .map((r, i) => `[${i + 1}] ${r.text} (Source: ${r.metadata.source})`)
      .join("\n\n");

    // Generate answer using Granite
    const answer = await this.granite.chat([
      {
        role: "system",
        content: `You are a helpful assistant that answers questions based on the provided context.
Use only the information from the context to answer. If the answer is not in the context, say so.`,
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion: ${question}`,
      },
    ]);

    return answer;
  }
}
