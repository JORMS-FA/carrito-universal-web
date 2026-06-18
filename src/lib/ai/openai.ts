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
        throw new Error(`Failed to parse OpenAI response as JSON: ${cleaned.slice(0, 200)}`);
      }
    }
    throw new Error(`No JSON object found in OpenAI response: ${cleaned.slice(0, 200)}`);
  }
}

export async function extractWithOpenAI(apiKey: string, model: string, url: string, html: string): Promise<ProductExtraction> {
  const resolvedModel = model || 'gpt-4o-mini';
  const endpoint = 'https://api.openai.com/v1/chat/completions';

  const truncatedHtml = truncate(html, 30000);
  const userContent = `URL: ${url}\n\nHTML:\n${truncatedHtml}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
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
    throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error(`OpenAI returned an empty or unexpected response: ${JSON.stringify(data)}`);
  }

  return safeParseJson(text);
}
