import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'NVIDIA GenAI Lab | LLM Learning Studio', description: 'An independent hands-on learning lab for generative AI, large language models, prompt engineering and RAG.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
