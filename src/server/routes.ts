import { RAGService } from "../services/rag.ts";

export async function handleChat(
  req: Request,
  rag: RAGService
): Promise<Response> {
  try {
    const formData = await req.formData();
    const question = formData.get("question")?.toString();

    if (!question) {
      return new Response("Question is required", { status: 400 });
    }

    // Get answer from RAG
    const answer = await rag.answerQuestion(question);

    // Return HTML fragment for HTMX
    const html = `
      <!-- User message -->
      <div class="flex justify-end mb-4">
        <div class="max-w-2xl">
          <div class="bg-blue-600 text-white rounded-2xl px-5 py-3 shadow-sm">
            <p class="message-content whitespace-pre-wrap">${escapeHtml(question)}</p>
          </div>
        </div>
      </div>

      <!-- Assistant message -->
      <div class="flex justify-start mb-6">
        <div class="max-w-2xl">
          <div class="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-200">
            <div class="flex items-center gap-2 mb-2">
              <div class="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                </svg>
              </div>
              <span class="text-xs font-medium text-gray-500">Assistant</span>
            </div>
            <p class="message-content text-gray-800 whitespace-pre-wrap leading-relaxed">${escapeHtml(answer)}</p>
          </div>
        </div>
      </div>
    `;

    return new Response(html, {
      headers: { "Content-Type": "text/html" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response("Error processing question", { status: 500 });
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
