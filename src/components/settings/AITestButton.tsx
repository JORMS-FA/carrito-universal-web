import { useState } from 'react';
import { useSettingsStore } from '../../lib/stores/settingsStore';
import type { AIProvider } from '../../types';

type TestStatus = 'idle' | 'loading' | 'success' | 'error';

async function testGemini(apiKey: string, model: string): Promise<string> {
  const resolvedModel = model || 'gemini-2.0-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${resolvedModel}:generateContent?key=${apiKey}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Responde solo con "OK" si recibes este mensaje.' }] }],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text}`);
  }
  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function testOpenAI(apiKey: string, model: string): Promise<string> {
  const resolvedModel = model || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: resolvedModel,
      messages: [
        { role: 'user', content: 'Responde solo con "OK" si recibes este mensaje.' },
      ],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text}`);
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content || '';
}

async function testOpenRouter(apiKey: string, model: string): Promise<string> {
  const resolvedModel = model || 'google/gemini-2.0-flash-001';
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Carrito Universal',
    },
    body: JSON.stringify({
      model: resolvedModel,
      messages: [
        { role: 'user', content: 'Responde solo con "OK" si recibes este mensaje.' },
      ],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text}`);
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content || '';
}

async function testOllama(ollamaUrl: string, model: string): Promise<string> {
  const resolvedUrl = ollamaUrl || 'http://localhost:11434';
  const resolvedModel = model || 'llama3.2';
  const response = await fetch(`${resolvedUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: resolvedModel,
      prompt: 'Responde solo con "OK" si recibes este mensaje.',
      stream: false,
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error ${response.status}: ${text}`);
  }
  const data = await response.json();
  return data?.response || '';
}

export default function AITestButton() {
  const { aiProvider, aiApiKey, aiModel, aiOllamaUrl } = useSettingsStore();
  const [status, setStatus] = useState<TestStatus>('idle');
  const [message, setMessage] = useState('');

  const handleTest = async () => {
    setStatus('loading');
    setMessage('');
    try {
      let result: string;
      switch (aiProvider) {
        case 'gemini':
          result = await testGemini(aiApiKey, aiModel);
          break;
        case 'openai':
          result = await testOpenAI(aiApiKey, aiModel);
          break;
        case 'openrouter':
          result = await testOpenRouter(aiApiKey, aiModel);
          break;
        case 'ollama':
          result = await testOllama(aiOllamaUrl, aiModel);
          break;
        default:
          throw new Error('Proveedor no soportado');
      }
      setStatus('success');
      setMessage(result.trim() || 'Respuesta vacía, pero la conexión funciona.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Error de conexión');
    }
  };

  return (
    <div>
      <button
        onClick={handleTest}
        disabled={status === 'loading'}
        className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
        style={{ background: 'var(--oneui-primary)', color: 'white' }}
      >
        {status === 'loading' ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : status === 'success' ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        ) : status === 'error' ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        ) : null}
        {status === 'loading' ? 'Probando...' : 'Probar conexión'}
      </button>
      {message && (
        <p
          className="mt-2 text-xs"
          style={{ color: status === 'success' ? '#43a047' : status === 'error' ? '#e53935' : 'var(--oneui-text-secondary)' }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
