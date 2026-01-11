export interface GraniteMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GraniteResponse {
  message: {
    content: string;
  };
}

export class GraniteClient {
  private baseUrl: string;
  private model: string;

  constructor(baseUrl = "http://localhost:11434", model = "ibm/granite4:3b") {
    this.baseUrl = baseUrl;
    this.model = model;
  }

  async chat(messages: GraniteMessage[]): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Granite API error: ${response.statusText}`);
    }

    const data: GraniteResponse = await response.json();
    return data.message.content;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Embedding API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.embedding;
  }
}
