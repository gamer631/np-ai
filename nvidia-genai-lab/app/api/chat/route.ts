import { NextRequest, NextResponse } from "next/server";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type Topic = { terms: string[]; title: string; answer: string };

const topics: Topic[] = [
  { terms: ["transformer", "attention", "self attention"], title: "Transformer architecture", answer: "A **Transformer** is a neural-network architecture that processes sequences using attention.\n\n1. **Tokenization:** text is split into tokens.\n2. **Embeddings:** tokens become numerical vectors.\n3. **Self-attention:** each token weighs information from other tokens to build context.\n4. **Feed-forward layers:** transform the contextual representations.\n5. **Output layer:** predicts the next token or task output.\n\nThe important idea is that attention lets a model relate distant parts of an input instead of reading only one word at a time." },
  { terms: ["rag", "retrieval augmented", "vector database"], title: "Retrieval-augmented generation", answer: "**RAG (retrieval-augmented generation)** gives a language model relevant external information at answer time.\n\n**Typical pipeline:**\n1. Collect trusted documents.\n2. Split them into chunks with useful overlap.\n3. Convert chunks into embeddings.\n4. Store embeddings and metadata in a vector index.\n5. Embed the user's question and retrieve relevant chunks.\n6. Give the retrieved context to the model and ask it to answer from those sources.\n\nRAG is useful when knowledge changes frequently or must come from private documents. Evaluate retrieval quality separately from answer quality." },
  { terms: ["token", "tokenization", "embedding"], title: "Tokens and embeddings", answer: "**Tokens** are the units a language model reads and predicts. A token may be a word, part of a word, punctuation, or another symbol. Tokenization converts text into token IDs.\n\nAn **embedding** maps each token (or other item) to a vector of numbers. These vectors give neural networks a numerical representation they can learn from. Similar meanings can develop related vector representations, but embeddings are not human-readable definitions." },
  { terms: ["prompt engineering", "system prompt", "prompt"], title: "Prompt engineering", answer: "A reliable prompt specifies the **role, task, context, constraints, and output format**.\n\nTry this template:\n- Role: You are a careful research assistant.\n- Task: Explain the topic and answer the question.\n- Context: [add relevant background].\n- Constraints: Separate verified facts from assumptions; do not invent sources or statistics.\n- Output: Summary, step-by-step explanation, examples, and limitations.\n\nIterate by changing one instruction at a time and comparing results." },
  { terms: ["fine tuning", "fine-tuning", "finetune"], title: "Fine-tuning", answer: "**Fine-tuning** continues training a pretrained model on a curated dataset so it adapts to a task, style, or domain. It is different from RAG: fine-tuning changes model parameters, while RAG supplies external context at inference time.\n\nBefore fine-tuning, establish a baseline, clean and split the dataset, check licensing and privacy, choose an evaluation set, and compare quality and cost against prompting or RAG. Parameter-efficient methods such as LoRA can reduce compute requirements." },
  { terms: ["machine learning", "ml model", "supervised learning", "neural network"], title: "Machine learning", answer: "**Machine learning** is a field where systems learn patterns from data to make predictions or decisions.\n\n- **Supervised learning:** learns from labeled examples.\n- **Unsupervised learning:** finds structure in data without target labels.\n- **Reinforcement learning:** learns actions through rewards and feedback.\n\nA sound workflow defines the problem, collects representative data, creates train/validation/test splits, trains a baseline, evaluates with appropriate metrics, checks bias and failure cases, then monitors the deployed system." },
  { terms: ["python", "pip", "virtual environment"], title: "Python development", answer: "A clean Python project starts with an isolated environment and reproducible dependencies.\n\n```bash\npython -m venv .venv\n# Windows PowerShell\n.venv\\Scripts\\Activate.ps1\n# macOS / Linux\nsource .venv/bin/activate\npython -m pip install --upgrade pip\n```\n\nPut application code in modules, keep secrets in environment variables, pin dependencies for reproducible deployments, add tests, and handle errors explicitly. Tell me what you want to build and I can outline the files and code." },
  { terms: ["api", "rest api", "endpoint"], title: "Building an API", answer: "An **API** is a defined interface that lets software communicate. A REST-style API commonly exposes resources through HTTP methods such as GET, POST, PATCH, and DELETE.\n\nA good API validates inputs, uses appropriate status codes, authenticates protected operations, rate-limits abuse, avoids leaking secrets, documents request/response schemas, and has automated tests. This project currently exposes its own POST endpoint at `/api/chat`." },
  { terms: ["llm", "large language model", "generative ai", "gen ai"], title: "Large language models", answer: "A **large language model (LLM)** is a neural network trained to model sequences of tokens. Many modern LLMs use Transformer architectures. During generation, the model repeatedly predicts likely next tokens based on its input and previous output.\n\nImportant concepts include tokenization, context windows, attention, pretraining, instruction tuning, inference, evaluation, hallucinations, and safety. A production application also needs access controls, monitoring, privacy protections, and a way to verify important claims." },
];

function answerLocally(messages: ChatMessage[], imageUrl: string): string {
  const latest = [...messages].reverse().find((m) => m.role === "user")?.content?.trim() ?? "";
  const query = latest.toLowerCase();
  const previous = messages.filter((m) => m.role !== "system").slice(-8);
  if (imageUrl) return "This offline assistant does not include a vision model, so it cannot inspect the image URL yet. I can still help if you describe what is visible, or we can connect a locally hosted vision model later.";
  if (!latest) return "Hello! I'm NIL Local AI, the built-in assistant for this GenAI learning lab. Ask me about LLMs, Transformers, RAG, Python, machine learning, APIs, or prompt engineering.";
  if (/^(hi|hello|hey|namaste|नमस्ते)[!. ]*$/i.test(latest)) return "Hello! Welcome to the GenAI Lab. What would you like to learn or build today?";
  if (/what can you do|help|capabilities|who are you/i.test(query)) return "I'm **NIL Local AI**, the project's built-in, no-key assistant. I can explain core AI and software topics, help structure projects, suggest Python examples, and guide your learning. I run locally within this app using a lightweight knowledge-and-reasoning engine—not a downloaded neural-network model. I don't browse the web or inspect images in this mode.";
  if (/^(why|how|example|give me an example|show me|continue|go deeper|explain more|in python|code example)\\b/.test(query)) {
    const earlierUser = [...messages.slice(0, -1)].reverse().find((m) => m.role === "user")?.content?.toLowerCase() ?? "";
    const earlierTopic = topics.find((item) => item.terms.some((term) => earlierUser.includes(term)));
    if (earlierTopic) {
      return `## Continuing: ${earlierTopic.title}\\n\\nYou asked a follow-up about ${earlierTopic.title.toLowerCase()}. Here's a practical way to think about it:\\n\\n- Start with the input and identify what information the system receives.\\n- Break the process into small steps and inspect the output of each step.\\n- Test with a simple example, then change one variable at a time.\\n\\nFor a hands-on exercise, build a tiny version of this concept in Python and compare its output with your expected result. Ask me for a specific code example if you want to implement it.`;
    }
  }
  const topic = topics.find((item) => item.terms.some((term) => query.includes(term)));
  if (topic) return `## ${topic.title}\n\n${topic.answer}\n\n**Want to go deeper?** Ask for a beginner example, a Python implementation, a diagram description, or a small hands-on exercise.`;
  if (/thank/.test(query)) return "You're welcome! Keep experimenting—small, testable projects are one of the best ways to learn AI.";
  if (/calculate|what is [0-9].*[+*/-]/i.test(query)) return "I can help with the method, but this lightweight offline version does not execute arbitrary code or act as a general calculator. Share the exact expression and I can walk through the steps.";
  const context = previous.length > 1 ? " I can use the recent messages in this conversation as context." : "";
  return `I understand you're asking: **"${latest.slice(0, 500)}"**.\n\nI don't have a full language model loaded in this no-API version, so I won't pretend to know an answer I can't support. I can currently give structured help on Transformers, LLM fundamentals, tokens and embeddings, prompt engineering, fine-tuning, RAG, machine learning, Python, and API design.\n\nTry asking: "Explain RAG with a Python example" or "Create a beginner machine-learning project plan".${context}`;
}

function toSse(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const parts = text.match(/\S+\s*/g) ?? [text];
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const part of parts) {
        const payload = JSON.stringify({ choices: [{ delta: { content: part } }] });
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        await new Promise((resolve) => setTimeout(resolve, 8));
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[] | undefined;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return NextResponse.json({ error: "Provide between 1 and 30 messages." }, { status: 400 });
    }
    if (messages.some((m) => !m || !["system", "user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 12000)) {
      return NextResponse.json({ error: "Invalid message payload." }, { status: 400 });
    }
    if (imageUrl) {
      let parsed: URL;
      try { parsed = new URL(imageUrl); } catch { return NextResponse.json({ error: "Image URL must be valid." }, { status: 400 }); }
      if (parsed.protocol !== "https:") return NextResponse.json({ error: "Only HTTPS image URLs are accepted." }, { status: 400 });
    }

    const answer = answerLocally(messages, imageUrl);
    return new Response(toSse(answer), {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-AI-Engine": "nil-local-knowledge-engine",
      },
    });
  } catch (error) {
    console.error("Local chat route error", error);
    return NextResponse.json({ error: "Unable to process this request." }, { status: 500 });
  }
}
