"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, BrainCircuit, Check, ChevronDown, CircleHelp, Code2, Cpu, FileText, FlaskConical, Gauge, Layers3, Menu, MessageSquare, Network, Play, Plus, Search, Send, Settings2, Sparkles, Terminal, WandSparkles, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const DEFAULT_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";
const starter = [
  { title: "Explain transformers", detail: "Understand attention, tokens and context windows.", prompt: "Explain the transformer architecture in simple terms, including self-attention and positional encoding." },
  { title: "Improve a prompt", detail: "Turn a vague request into a reliable instruction.", prompt: "Act as a prompt engineer. Improve this prompt and explain each improvement: Write a market research report." },
  { title: "Explore RAG", detail: "Learn how retrieval grounds model responses.", prompt: "Walk me through a retrieval-augmented generation pipeline, from document chunking to answer generation." },
];
const nav = [{ label: "Overview", icon: Layers3 }, { label: "LLM Playground", icon: MessageSquare }, { label: "Prompt Studio", icon: WandSparkles }, { label: "RAG Lab", icon: Network }, { label: "Learning Path", icon: BookOpen }];
const lessons = ["Foundations of generative AI", "Transformer architecture", "Tokenization & embeddings", "Prompt engineering", "Fine-tuning concepts", "Retrieval-augmented generation", "Evaluation & responsible AI"];

function demoAnswer(prompt: string) {
  const p = prompt.toLowerCase();
  if (p.includes("rag") || p.includes("retrieval")) return "RAG combines search with generation. A typical pipeline is: (1) ingest trusted documents, (2) split them into overlapping chunks, (3) embed each chunk into vectors, (4) retrieve the most relevant chunks for a question, and (5) pass those chunks to an LLM with instructions to answer using the supplied context.\n\nWhy it helps: knowledge can be updated without retraining the model, and answers can be grounded in your own sources. Evaluate retrieval quality and cite the source chunks to reduce unsupported claims.";
  if (p.includes("transformer") || p.includes("attention")) return "A transformer is a neural-network architecture built around attention. First, text is converted into tokens and then into vectors called embeddings. Self-attention lets each token weigh information from other tokens in the sequence. Feed-forward layers transform those representations, while residual connections and normalization help training.\n\nThe key idea: context is computed across tokens in parallel, helping the model learn relationships such as meaning, syntax and long-range dependencies.";
  if (p.includes("prompt")) return "A stronger prompt usually specifies five things: **role** (who the model should act as), **task** (the exact outcome), **context** (relevant background), **constraints** (format, scope and boundaries), and **success criteria** (what a good answer includes).\n\nTry this structure:\n\nRole: You are a careful research analyst.\nTask: Produce a concise market research brief.\nContext: [insert market, audience and timeframe].\nConstraints: Separate evidence from assumptions; do not invent statistics.\nOutput: Executive summary, findings, risks and open questions.";
  return "This learning demo illustrates how an LLM assistant can interpret an instruction, identify the task and produce a structured response. In a live setup, configure NVIDIA_API_KEY on the server to route requests to NVIDIA's hosted inference API.\n\nFor reliable results, provide context, state constraints, ask for a clear output format and verify important claims against trusted sources.";
}

export default function Home() {
  const [active, setActive] = useState("LLM Playground");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: "Welcome to the GenAI Lab powered by Nemotron. Ask a question, paste an image URL for vision analysis, or choose a guided starter below." }]);
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [imageUrl, setImageUrl] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [copied, setCopied] = useState(false);
  const count = useMemo(() => messages.reduce((n, m) => n + m.content.trim().split(/\s+/).length, 0), [messages]);

  async function sendMessage(value = prompt) {
    const text = value.trim();
    const image = imageUrl.trim();
    if ((!text && !image) || busy) return;
    const displayText = text || "Describe this image.";
    setMessages((old) => [...old, { role: "user", content: image ? displayText + "\\n[Image: " + image + "]" : displayText }, { role: "assistant", content: "" }]);
    setPrompt("");
    setImageUrl("");
    setBusy(true);
    try {
      const requestMessages = [...messages, { role: "user" as const, content: displayText }];
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: requestMessages, imageUrl: image || undefined, model, temperature }) });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "The model request failed.");
      }
      if (!res.body) throw new Error("Streaming is not available in this browser.");
      setMode("live");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        const events = buffer.split("\\n\\n");
        buffer = events.pop() || "";
        for (const event of events) {
          const line = event.split("\\n").find((item) => item.startsWith("data: "));
          if (!line) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (typeof delta === "string") {
              answer += delta;
              setMessages((old) => old.map((message, index) => index === old.length - 1 ? { ...message, content: answer } : message));
            }
          } catch { /* Ignore incomplete or provider metadata events. */ }
        }
      }
      if (!answer) throw new Error("The model returned an empty response.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed.";
      setMessages((old) => old.map((item, index) => index === old.length - 1 ? { ...item, content: "Live inference error: " + message } : item));
      setMode("demo");
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <aside className={mobileNav ? "sidebar open" : "sidebar"}>
      <div className="brand"><div className="brand-mark"><BrainCircuit size={23}/></div><div><strong>GENAI <span>LAB</span></strong><small>LEARNING ENVIRONMENT</small></div><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(({label, icon: Icon}) => <button key={label} className={active === label ? "nav-item selected" : "nav-item"} onClick={() => {setActive(label); setMobileNav(false);}}><Icon size={17}/><span>{label}</span>{label === "LLM Playground" && <i/>}</button>)}</nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">YOUR PROGRESS</div>
      <div className="progress-card"><div className="progress-top"><span>Course completion</span><b>0%</b></div><div className="progress-track"><i/></div><small>7 modules · self-paced</small></div>
      <div className="sidebar-bottom"><div className="avatar">GL</div><div><b>Guest learner</b><small>Local workspace</small></div><Settings2 size={17}/></div>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
    <section className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="top-actions"><span className="status-dot"/> <span className="status-text">SYSTEM OPERATIONAL</span><button className="help"><CircleHelp size={17}/></button></div></header>
      <div className="content">
        <div className="eyebrow"><span/> INDEPENDENT GENERATIVE AI COURSE PROJECT <span className="course-code">NCP-GENL STUDY TRACK</span></div>
        <div className="heading-row"><div><h1>{active === "LLM Playground" ? "LLM Playground" : active}</h1><p>Experiment with language models. Learn by building, testing and observing.</p></div><div className="header-chip"><Cpu size={15}/> NVIDIA NIM-READY</div></div>
        <div className="metrics">
          <div className="metric"><div className="metric-icon"><BrainCircuit size={17}/></div><div><small>MODEL WORKSPACE</small><b>LLM Inference</b><span>Chat completion</span></div></div>
          <div className="metric"><div className="metric-icon"><Activity size={17}/></div><div><small>SESSION TOKENS*</small><b>{count.toLocaleString()}</b><span>*Approx. word count proxy</span></div></div>
          <div className="metric"><div className="metric-icon"><FlaskConical size={17}/></div><div><small>RUNTIME MODE</small><b>{mode === "live" ? "Live inference" : "Demo simulation"}</b><span>{mode === "live" ? "NVIDIA API connected" : "No API key required"}</span></div></div>
        </div>
        <div className="lab-grid">
          <section className="panel chat-panel">
            <div className="panel-head"><div><div className="section-kicker">01 / INTERACTIVE ENVIRONMENT</div><h2><MessageSquare size={18}/> Model conversation</h2></div><button className="clear-btn" onClick={() => setMessages([{role:"assistant",content:"New session started. Ask me about generative AI, LLMs, prompting or RAG."}])}><Plus size={15}/> New session</button></div>
            <div className="model-row"><label>INFERENCE MODEL</label><div className="select-wrap"><select value={model} onChange={e=>setModel(e.target.value)}><option value="nvidia/nemotron-3.5-super-vl-120b-a12b">Nemotron 3.5 Super VL · 120B</option><option value="meta/llama-3.1-8b-instruct">Llama 3.1 · 8B Instruct</option><option value="meta/llama-3.3-70b-instruct">Llama 3.3 · 70B Instruct</option><option value="mistralai/mixtral-8x7b-instruct-v0.1">Mixtral · 8x7B Instruct</option></select><ChevronDown size={14}/></div><span className="model-tag">CHAT</span></div>
            <div className="messages">{messages.map((m,i)=><div className={m.role === "user" ? "message user-message" : "message"} key={i}><div className="message-avatar">{m.role === "user" ? "U" : <BrainCircuit size={17}/>}</div><div className="message-body"><div className="message-meta">{m.role === "user" ? "YOU" : "GENAI LAB ASSISTANT"} <span>{m.role === "assistant" ? "· RESPONSE" : "· INPUT"}</span></div><p>{m.content}</p></div></div>)}{busy && <div className="message"><div className="message-avatar"><BrainCircuit size={17}/></div><div className="message-body"><div className="message-meta">GENAI LAB ASSISTANT</div><p className="typing">Generating response<span>.</span><span>.</span><span>.</span></p></div></div>}</div>
            <div className="composer"><input className="image-url-input" type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="Optional image URL for vision analysis (https://...)" aria-label="Image URL"/><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void sendMessage();}}} placeholder="Ask a question or describe what you want to explore..." rows={3}/><div className="composer-foot"><span>↵ Enter to send · Shift + Enter for new line</span><button className="send-btn" disabled={busy || (!prompt.trim() && !imageUrl.trim())} onClick={()=>void sendMessage()}><Send size={15}/> Run prompt</button></div></div>
            <div className="privacy-note"><span className="lock-dot"/> Do not submit confidential or personal information. Responses may be inaccurate.</div>
          </section>
          <aside className="right-column">
            <section className="panel controls-panel"><div className="panel-head compact"><div><div className="section-kicker">02 / PARAMETERS</div><h2><Gauge size={17}/> Generation controls</h2></div><Settings2 size={17} className="muted"/></div><div className="control-line"><div><b>Temperature</b><small>Controls response randomness</small></div><strong>{temperature.toFixed(1)}</strong></div><input className="range" type="range" min="0" max="1.5" step="0.1" value={temperature} onChange={e=>setTemperature(Number(e.target.value))}/><div className="range-labels"><span>Precise</span><span>Creative</span></div><div className="control-divider"/><div className="control-line"><div><b>System prompt</b><small>Assistant behavior instruction</small></div><span className="editable-tag">EDITABLE</span></div><div className="system-prompt">You are a helpful AI learning assistant. Explain concepts clearly and distinguish facts from assumptions.</div><button className="text-action" onClick={()=>setPrompt("Explain the role of a system prompt in an LLM application, and give me three examples.")}>Explore system prompts <ArrowUpRight size={14}/></button></section>
            <section className="panel starters-panel"><div className="panel-head compact"><div><div className="section-kicker">03 / QUICK START</div><h2><Sparkles size={17}/> Guided experiments</h2></div></div>{starter.map((s,i)=><button className="starter" key={s.title} onClick={()=>void sendMessage(s.prompt)}><span className="starter-num">0{i+1}</span><span className="starter-copy"><b>{s.title}</b><small>{s.detail}</small></span><ArrowUpRight size={15}/></button>)}</section>
          </aside>
        </div>
        <section className="learning-strip"><div className="learning-title"><div className="learning-icon"><BookOpen size={18}/></div><div><div className="section-kicker">STRUCTURED LEARNING</div><h3>Generative AI & LLMs · Course roadmap</h3></div></div><div className="lesson-list">{lessons.map((l,i)=><div className="lesson" key={l}><span>{String(i+1).padStart(2,"0")}</span>{l}<Check size={14}/></div>)}</div></section>
        <footer><span>GENAI LAB <i>·</i> INDEPENDENT EDUCATIONAL PROJECT</span><span>Not affiliated with or endorsed by NVIDIA. NVIDIA and NVIDIA NIM are trademarks of NVIDIA Corporation.</span></footer>
      </div>
    </section>
  </main>;
}
