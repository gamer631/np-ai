import { NextRequest, NextResponse } from "next/server";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const DEFAULT_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";
const NVIDIA_ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[] | undefined;
    const model = typeof body.model === "string" ? body.model : DEFAULT_MODEL;
    const temperature = Number.isFinite(body.temperature) ? Math.min(1.5, Math.max(0, body.temperature)) : 1;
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

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "NVIDIA_API_KEY is not configured. Add it to the Vercel project environment variables to enable live Nemotron inference." }, { status: 503 });
    }

    const providerMessages = messages.map((message, index) => {
      if (imageUrl && index === messages.length - 1 && message.role === "user") {
        return { role: message.role, content: [
          { type: "text", text: message.content || "Describe this image." },
          { type: "image_url", image_url: { url: imageUrl } },
        ] };
      }
      return message;
    });

    const response = await fetch(NVIDIA_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: providerMessages,
        temperature,
        top_p: 0.95,
        max_tokens: 16384,
        seed: 42,
        stream: true,
        parallel_tool_calls: true,
        extra_body: { chat_template_kwargs: { enable_thinking: true } },
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("NVIDIA inference request failed", response.status, detail.slice(0, 500));
      return NextResponse.json({ error: "NVIDIA inference failed. Check your API key, model access and provider response." }, { status: 502 });
    }
    if (!response.body) return NextResponse.json({ error: "The inference provider returned no stream." }, { status: 502 });

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat route error", error);
    return NextResponse.json({ error: "Unable to process this request." }, { status: 500 });
  }
}
