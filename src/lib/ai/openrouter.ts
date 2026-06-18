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
        throw new Error(`Failed to parse OpenRouter response as JSON: ${cleaned.slice(0, 200)}`);
      }
    }
    throw new Error(`No JSON object found in OpenRouter response: ${cleaned.slice(0, 200)}`);
  }
}

export async function extractWithOpenRouter(apiKey: string, model: string, url: string, html: string): Promise<ProductExtraction> {
  const resolvedModel = model || 'google/gemini-2.0-flash-001';
  const endpoint = 'https://openrouter.ai/api/v1/chat/completions';

  const truncatedHtml = truncate(html, 30000);
  const userContent = `URL: ${url}\n\nHTML:\n${truncatedHtml}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://carrito-universal-web.vercel.app',
      'X-Title': 'Carrito Universal',
    },
    body: JSON.stringify({
      model: resolvedModel,
      messages: [
        { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error(`OpenRouter returned an empty or unexpected response: ${JSON.stringify(data)}`);
  }

  return safeParseJson(text);
}
