import { serveDir } from "@std/http/file-server";
import { GraniteClient } from "../services/granite-client.ts";
import { VectorSearch } from "../services/vector-search.ts";
import { RAGService } from "../services/rag.ts";
import { handleChat } from "./routes.ts";

const PORT = 8000;

// Load embeddings on startup
console.log("Loading embeddings...");
const vectorSearch = await VectorSearch.load("./data/processed/embeddings.json");
console.log("Embeddings loaded!");

// Initialize services
const granite = new GraniteClient();
const rag = new RAGService(granite, vectorSearch);

async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);

  // Serve static files from /public
  if (url.pathname.startsWith("/public")) {
    return serveDir(req, {
      fsRoot: "public",
      urlRoot: "public",
    });
  }

  // API routes
  if (url.pathname === "/chat" && req.method === "POST") {
    return await handleChat(req, rag);
  }

  // Serve index.html for root
  if (url.pathname === "/") {
    const html = await Deno.readTextFile("./public/index.html");
    return new Response(html, {
      headers: { "Content-Type": "text/html" },
    });
  }

  return new Response("Not Found", { status: 404 });
}

console.log(`Server running on http://localhost:${PORT}`);
Deno.serve({ port: PORT }, handler);
