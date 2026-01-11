export interface TextChunk {
  text: string;
  metadata: {
    source: string;
    chunkIndex: number;
  };
}

export function chunkText(
  text: string,
  source: string,
  chunkSize = 500,
  overlap = 100
): TextChunk[] {
  const chunks: TextChunk[] = [];
  const words = text.split(/\s+/);

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunkWords = words.slice(i, i + chunkSize);
    const chunkText = chunkWords.join(" ");

    chunks.push({
      text: chunkText,
      metadata: {
        source,
        chunkIndex: Math.floor(i / (chunkSize - overlap)),
      },
    });

    if (i + chunkSize >= words.length) break;
  }

  return chunks;
}
