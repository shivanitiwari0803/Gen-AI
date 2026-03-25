import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
});

export async function askAI(messages, searchResults = []) {
  try {
    if (!messages || messages.length === 0) {
      throw new Error("No messages provided to AI");
    }

    const lastMessage = messages[messages.length - 1]?.content;

    if (!lastMessage) {
      throw new Error("Message content is empty");
    }

    // 🔍 Build context from Tavily
    let context = "";
    if (searchResults.length > 0) {
      context = searchResults
        .map((r, i) => `[${i + 1}] ${r.title}\n${r.content}\nURL: ${r.url}`)
        .join("\n\n");
    }

    // 🧠 System prompt (VERY IMPORTANT)
    const prompt = `
You are an AI like Perplexity.

Rules:
- Answer clearly and concisely
- Use the provided sources
- Do not include citations like [1], [2] wherever relevant
- If unsure, say you don't know
- Do NOT make up facts

User Question:
${lastMessage}

Sources:
${context}
`;

    // 🤖 Call Gemini
    const result = await model.invoke(prompt);

    return result?.content || "No response";
  } catch (err) {
    console.error("AI ERROR:", err);
    throw err;
  }
}
