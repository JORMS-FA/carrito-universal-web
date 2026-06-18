import { EXTRACTION_SYSTEM_PROMPT, type ProductExtraction } from './provider';

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) : str;
}

function safeParseJson(text: string): ProductExtraction {
  const cleaned = text.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned) as ProductExtraction;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as ProductExtraction;
      } catch (innerErr) {
        throw new Error(`Failed to parse Ollama response as JSON: ${cleaned.slice(0, 200)}`);
      }
    }
    throw new Error(`No JSON object found in Ollama response: ${cleaned.slice(0, 200)}`);
  }
}

export async function extractWithOllama(ollamaUrl: string, model: string, url: string, html: string): Promise<ProductExtraction> {
  const resolvedUrl = ollamaUrl || 'http://localhost:11434';
  const resolvedModel = model || 'llama3.2';
  const endpoint = `${resolvedUrl}/api/generate`;

  const truncatedHtml = truncate(html, 30000);
  const prompt = `${EXTRACTION_SYSTEM_PROMPT}\n\nURL: ${url}\n\nHTML:\n${truncatedHtml}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: resolvedModel,
      prompt,
      stream: false,
      format: 'json',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data?.response;
  if (!text) {
    throw new Error(`Ollama returned an empty or unexpected response: ${JSON.stringify(data)}`);
  }

  return safeParseJson(text);
}
