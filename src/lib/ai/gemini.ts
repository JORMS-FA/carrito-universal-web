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
        throw new Error(`Failed to parse Gemini response as JSON: ${cleaned.slice(0, 200)}`);
      }
    }
    throw new Error(`No JSON object found in Gemini response: ${cleaned.slice(0, 200)}`);
  }
}

export async function extractWithGemini(apiKey: string, model: string, url: string, html: string): Promise<ProductExtraction> {
  const resolvedModel = model || 'gemini-2.0-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${resolvedModel}:generateContent?key=${apiKey}`;

  const truncatedHtml = truncate(html, 30000);
  const prompt = `${EXTRACTION_SYSTEM_PROMPT}\n\nURL: ${url}\n\nHTML:\n${truncatedHtml}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error(`Gemini returned an empty or unexpected response: ${JSON.stringify(data)}`);
  }

  return safeParseJson(text);
}
