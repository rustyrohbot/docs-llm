import { walk } from "@std/fs";
import { join } from "@std/path";
import { chunkText } from "../src/lib/chunk.ts";
import { GraniteClient } from "../src/services/granite-client.ts";
import * as pdfjsLib from "pdfjs-dist";

interface EmbeddingData {
  chunks: Array<{
    id: string;
    text: string;
    embedding: number[];
    metadata: {
      source: string;
      chunkIndex: number;
    };
  }>;
}

async function extractPdfText(filePath: string): Promise<string> {
  const data = await Deno.readFile(filePath);
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  let fullText = "";

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(" ");
    fullText += pageText + "\n";
  }

  return fullText;
}

async function buildEmbeddings() {
  console.log("Starting document processing...");

  const granite = new GraniteClient();
  const embeddingData: EmbeddingData = { chunks: [] };

  const documentsDir = "./data/documents";
  const outputPath = "./data/processed/embeddings.json";

  // Walk through all documents
  for await (const entry of walk(documentsDir, { exts: [".txt", ".md", ".pdf"] })) {
    if (!entry.isFile) continue;

    console.log(`Processing: ${entry.name}`);

    // Read document based on file type
    let content: string;
    if (entry.path.endsWith(".pdf")) {
      content = await extractPdfText(entry.path);
    } else {
      content = await Deno.readTextFile(entry.path);
    }

    // Chunk document
    const chunks = chunkText(content, entry.name);

    // Generate embeddings for each chunk
    for (const chunk of chunks) {
      const embedding = await granite.generateEmbedding(chunk.text);

      embeddingData.chunks.push({
        id: `${entry.name}_chunk_${chunk.metadata.chunkIndex}`,
        text: chunk.text,
        embedding,
        metadata: chunk.metadata,
      });

      console.log(`  Processed chunk ${chunk.metadata.chunkIndex}`);
    }
  }

  // Ensure output directory exists
  await Deno.mkdir("./data/processed", { recursive: true });

  // Write embeddings to file
  await Deno.writeTextFile(outputPath, JSON.stringify(embeddingData, null, 2));

  console.log(`\nDone! Processed ${embeddingData.chunks.length} chunks`);
  console.log(`Embeddings saved to: ${outputPath}`);
}

if (import.meta.main) {
  await buildEmbeddings();
}
