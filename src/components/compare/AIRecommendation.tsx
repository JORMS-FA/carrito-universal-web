import { useState } from 'react';
import type { Product } from '../../types';
import { useSettingsStore } from '../../lib/stores/settingsStore';
import { generateComparison } from '../../lib/ai/provider';

interface AIRecommendationProps {
  products: Product[];
}

function buildPrompt(products: Product[]): string {
  const lines = products.map((p, i) => {
    const pros = (p.pros || '').split(',').map(s => s.trim()).filter(Boolean).join(', ');
    const contras = (p.contras || '').split(',').map(s => s.trim()).filter(Boolean).join(', ');
    return `${i + 1}. ${p.title}
   - Marca: ${p.brand || 'N/A'}
   - Precio: ${p.currency}${Number(p.price).toFixed(2)}
   - Puntaje: ${p.score}/100
   - Calificación: ${p.rating}/5
   - Calidad: ${p.quality}/5
   - Pros: ${pros || 'Ninguno'}
   - Contras: ${contras || 'Ninguna'}`;
  });
  return `Productos a comparar:\n\n${lines.join('\n\n')}\n\n¿Cuál es el mejor producto y por qué? Explica tu razonamiento considerando precio, calidad, puntaje y características.`;
}

export default function AIRecommendation({ products }: AIRecommendationProps) {
  const { aiProvider, aiModel, aiApiKey, aiOllamaUrl } = useSettingsStore();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!aiApiKey && aiProvider !== 'ollama') {
      setError('No hay una clave API configurada. Ve a Configuración para añadirla.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const prompt = buildPrompt(products);
      const text = await generateComparison({
        provider: aiProvider,
        apiKey: aiApiKey,
        model: aiModel,
        ollamaUrl: aiOllamaUrl,
      }, prompt);
      setResult(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al analizar con IA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
      <h2 className="text-lg font-bold m-0 mb-1" style={{ color: 'var(--oneui-text-primary)' }}>
        Recomendación con IA
      </h2>
      <p className="text-sm m-0 mb-4" style={{ color: 'var(--oneui-text-secondary)' }}>
        La IA analizará los productos seleccionados y recomendará el mejor según precio, calidad y características
      </p>

      {!result && !loading && (
        <button
          onClick={handleAnalyze}
          className="px-6 py-2.5 rounded-full font-medium transition-all hover:opacity-90 text-sm flex items-center gap-2"
          style={{ background: 'var(--oneui-primary)', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a4 4 0 0 1 4 4c0 2-2 3-2 3h-4s-2-1-2-3a4 4 0 0 1 4-4z" />
            <path d="M12 14v4" />
            <path d="M8 22h8" />
          </svg>
          Analizar con IA
        </button>
      )}

      {loading && (
        <div className="flex items-center gap-3 py-4">
          <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--oneui-primary)', borderTopColor: 'transparent' }} />
          <span className="text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>Analizando productos...</span>
        </div>
      )}

      {result && (
        <div
          className="prose prose-sm max-w-none p-4 rounded-xl"
          style={{ background: 'var(--oneui-surface-variant)' }}
        >
          <div
            style={{ color: 'var(--oneui-text-primary)', whiteSpace: 'pre-wrap' }}
            dangerouslySetInnerHTML={{ __html: result.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') }}
          />
          <button
            onClick={() => { setResult(null); setError(null); }}
            className="mt-4 text-sm px-4 py-1.5 rounded-full transition-all"
            style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-secondary)', cursor: 'pointer' }}
          >
            Volver a analizar
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
          <p className="text-sm m-0" style={{ color: '#dc2626' }}>{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-sm px-4 py-1.5 rounded-full transition-all"
            style={{ background: 'white', border: '1px solid #fecaca', color: '#dc2626', cursor: 'pointer' }}
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
