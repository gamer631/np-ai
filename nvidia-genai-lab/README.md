# NIL GenAI Lab — Independent Course Project

An interactive learning environment for Generative AI and Large Language Models. It includes a built-in local assistant API, so the core chat experience works without NVIDIA credentials, paid API subscriptions, or third-party inference calls.

This is an independent educational project and is **not affiliated with, sponsored by, or endorsed by NVIDIA**.

## Features
- Responsive dark research-lab interface
- Built-in `POST /api/chat` local assistant API
- Streaming chat responses using Server-Sent Events
- Topic guidance for LLMs, Transformers, tokens, embeddings, prompt engineering, fine-tuning, RAG, machine learning, Python and API design
- Conversation context from recent messages
- No API key or external model required for the built-in assistant
- Learning roadmap covering core generative AI concepts
- Input validation and bounded message sizes

## Important limitation
The built-in engine is a lightweight, rule-and-knowledge-based educational assistant. It is **not** a trained large language model and does not provide Nemotron-level open-ended reasoning, image understanding, web browsing, or code execution. Image URLs are accepted by the interface but cannot be interpreted by the offline engine. A self-hosted model can be connected later behind the same API route.

## Stack
Next.js 15, React 19, TypeScript and a local server-side TypeScript response engine.

## Run locally
```bash
cd nvidia-genai-lab
npm install
npm run dev
```
Open http://localhost:3000.

No environment variables are required for local assistant mode.

## Deploy to Vercel
1. Import this GitHub repository into Vercel.
2. Set the **Root Directory** to `nvidia-genai-lab`.
3. Keep the framework preset as Next.js.
4. Deploy. No API key is required for the built-in local assistant.

## Learning roadmap
1. Foundations of generative AI
2. Transformer architecture
3. Tokenization and embeddings
4. Prompt engineering
5. Fine-tuning concepts
6. Retrieval-augmented generation
7. Evaluation and responsible AI

## Disclaimer
NVIDIA, NVIDIA NIM and related marks belong to NVIDIA Corporation. Their use here is descriptive and does not imply endorsement, certification, partnership or course completion. This application does not issue an NVIDIA certificate.
