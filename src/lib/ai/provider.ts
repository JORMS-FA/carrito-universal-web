export type AIProvider = 'gemini' | 'openai' | 'openrouter' | 'ollama';

export interface ProviderConfig {
  provider: AIProvider;
  apiKey?: string;
  model?: string;
  ollamaUrl?: string;
}

export interface ProductExtraction {
  title: string;
  brand: string;
  price: number;
  currency: string;
  category: string;
  description: string;
  sourceStore: string;
  imageUrl: string;
  rating: number;
  summaryMd: string;
  quality: number;
  pros: string;
  contras: string;
  score: number;
}

export const EXTRACTION_SYSTEM_PROMPT = `You are a product data extraction assistant. Extract product information from the provided HTML content and return STRICT JSON with these fields:
- title: product title
- brand: brand name
- price: price as a number only (no currency symbol, no commas)
- currency: currency symbol like $, €, £, etc.
- category: one of these exact values: Electrónica, Ropa, Hogar, Deportes, Libros, Juguetes, Alimentos, Belleza, Salud, Música, Videojuegos, Herramientas, Jardín, Mascotas, Oficina, Accesorios, Otros
- description: product description text
- sourceStore: store name like Amazon, MercadoLibre, etc.
- imageUrl: main product image URL
- rating: float between 0 and 5
- summaryMd: brief AI summary in markdown format
- quality: integer 1-5
- pros: comma-separated list of pros
- contras: comma-separated list of cons
- score: integer 1-100

Respond ONLY with a valid JSON object. No markdown, no code blocks, no explanation.`;

import { extractWithGemini } from './gemini';
import { extractWithOpenAI } from './openai';
import { extractWithOpenRouter } from './openrouter';
import { extractWithOllama } from './ollama';

export async function extractProduct(config: ProviderConfig, url: string, html: string): Promise<ProductExtraction> {
  switch (config.provider) {
    case 'gemini':
      return extractWithGemini(config.apiKey || '', config.model || '', url, html);
    case 'openai':
      return extractWithOpenAI(config.apiKey || '', config.model || '', url, html);
    case 'openrouter':
      return extractWithOpenRouter(config.apiKey || '', config.model || '', url, html);
    case 'ollama':
      return extractWithOllama(config.ollamaUrl || '', config.model || '', url, html);
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}

export async function fetchPageHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch page HTML: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

export const COMPARISON_SYSTEM_PROMPT = `Eres un asistente de comparación de productos. Analiza los productos proporcionados y recomienda el mejor, explicando detalladamente tu razonamiento. Responde en español con un formato claro y bien estructurado. Usa markdown para dar formato a tu respuesta.`;

export async function generateComparison(config: ProviderConfig, prompt: string): Promise<string> {
  switch (config.provider) {
    case 'gemini': {
      const model = config.model || 'gemini-2.0-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: `${COMPARISON_SYSTEM_PROMPT}\n\n${prompt}` }] }] }),
      });
      if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sin respuesta';
    }
    case 'openai': {
      const model = config.model || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: 'system', content: COMPARISON_SYSTEM_PROMPT }, { role: 'user', content: prompt }] }),
      });
      if (!res.ok) throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || 'Sin respuesta';
    }
    case 'openrouter': {
      const model = config.model || 'google/gemini-2.0-flash-001';
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}`, 'HTTP-Referer': 'https://carrito-universal-web.vercel.app', 'X-Title': 'Carrito Universal' },
        body: JSON.stringify({ model, messages: [{ role: 'system', content: COMPARISON_SYSTEM_PROMPT }, { role: 'user', content: prompt }] }),
      });
      if (!res.ok) throw new Error(`OpenRouter error ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || 'Sin respuesta';
    }
    case 'ollama': {
      const url = config.ollamaUrl || 'http://localhost:11434';
      const model = config.model || 'llama3.2';
      const res = await fetch(`${url}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt: `${COMPARISON_SYSTEM_PROMPT}\n\n${prompt}`, stream: false }),
      });
      if (!res.ok) throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data?.response || 'Sin respuesta';
    }
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}
