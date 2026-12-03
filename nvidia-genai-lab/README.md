# NVIDIA GenAI Lab — Independent Course Project

An interactive learning environment for Generative AI and Large Language Models, designed as a practical companion to an LLM learning track. This is an independent educational project and is **not affiliated with, sponsored by, or endorsed by NVIDIA**.

## Features
- Responsive dark research-lab interface
- LLM conversation workspace with guided starter prompts
- Adjustable temperature and model selection
- Learning roadmap covering transformers, tokens, embeddings, prompting, fine-tuning, RAG and evaluation
- Demo mode works without credentials
- Streaming NVIDIA hosted inference through the Nemotron 3.5 Super VL model, including image URL input
- Input validation, bounded message sizes, server-only API key and safe error responses

## Stack
Next.js 15, React 19, TypeScript, CSS and NVIDIA hosted inference API (optional).

## Run locally
```bash
cd nvidia-genai-lab
npm install
npm run dev
```
Open http://localhost:3000.

## Enable live inference
Create a server-side environment variable named `NVIDIA_API_KEY` using an API key issued through NVIDIA's developer platform. Never expose this key in a `NEXT_PUBLIC_*` variable or commit it to Git. The API route uses the NVIDIA Integrate chat-completions endpoint with `nvidia/nemotron-3.5-super-vl-120b-a12b` by default. It supports streamed text responses and HTTPS image URLs for vision prompts. Model availability and access depend on your NVIDIA account and current catalog.

Without this variable, the learning interface remains available, but live chat requests return a configuration error until the key is added.

## Deploy to Vercel
1. Import this GitHub repository into Vercel.
2. Set the **Root Directory** to `nvidia-genai-lab`.
3. Keep the framework preset as Next.js.
4. Add `NVIDIA_API_KEY` in Project Settings → Environment Variables if live inference is desired.
5. Deploy.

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
