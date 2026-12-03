import { NextRequest, NextResponse } from "next/server";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[] | undefined;
    const model = typeof body.model === "string" ? body.model : "meta/llama-3.1-8b-instruct";
    const temperature = Number.isFinite(body.temperature) ? Math.min(1.5, Math.max(0, body.temperature)) : 0.7;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return NextResponse.json({ error: "Provide between 1 and 30 messages." }, { status: 400 });
    }
    if (messages.some((m) => !m || !["system", "user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 12000)) {
      return NextResponse.json({ error: "Invalid message payload." }, { status: 400 });
    }
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ mode: "demo", content: "Demo mode is active because NVIDIA_API_KEY is not configured. Your prompt was received. Add the key as a server-side environment variable in Vercel to enable live inference.\n\nFor now, use the guided experiments to explore transformer architecture, prompt engineering and RAG." });
    }
    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, temperature, max_tokens: 900, stream: false }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("NVIDIA inference request failed", response.status, detail.slice(0, 500));
      return NextResponse.json({ error: "The inference provider returned an error. Check your model access and server configuration." }, { status: 502 });
    }
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") return NextResponse.json({ error: "The model returned an empty response." }, { status: 502 });
    return NextResponse.json({ mode: "live", content });
  } catch (error) {
    console.error("Chat route error", error);
    return NextResponse.json({ error: "Unable to process this request." }, { status: 500 });
  }
}
