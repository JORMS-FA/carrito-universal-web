import type { Product } from '../../types';

interface CompareCardProps {
  product: Product;
  isBestValue: boolean;
  isHighestScore: boolean;
}

const priorityColors: Record<string, string> = {
  Alta: '#dc2626',
  Media: '#d97706',
  Baja: '#6b7280',
};

const statusColors: Record<string, string> = {
  'Por revisar': '#3b82f6',
  Prioritario: '#dc2626',
  'En espera': '#d97706',
  Comprado: '#16a34a',
  Descartado: '#9ca3af',
};

function Stars({ value, max = 5 }: { value: number; max?: number }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span style={{ color: '#f59e0b' }}>
      {Array.from({ length: max }, (_, i) => {
        if (i < full) return '\u2605';
        if (i === full && half) return '\u2605';
        return '\u2606';
      }).join('')}
    </span>
  );
}

function parseList(text: string): string[] {
  if (!text) return [];
  return text.split(',').map((s) => s.trim()).filter(Boolean);
}

function ScoreCircle({ score }: { score: number }) {
  const val = Math.min(Math.max(score ?? 0, 0), 100);
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (val / 100) * circ;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--oneui-border)" strokeWidth="3" />
      <circle cx="22" cy="22" r={r} fill="none" stroke="var(--oneui-primary)" strokeWidth="3" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 22 22)" />
      <text x="22" y="22" textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="bold" fill="var(--oneui-text-primary)">
        {Math.round(val)}
      </text>
    </svg>
  );
}

const DEFAULT_IMG = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect fill="#f3f4f6" width="400" height="300"/><text fill="#9ca3af" font-family="sans-serif" font-size="18" x="200" y="150" text-anchor="middle" dominant-baseline="middle">Sin imagen</text></svg>'
);

export default function CompareCard({ product, isBestValue, isHighestScore }: CompareCardProps) {
  const pros = parseList(product.pros).slice(0, 3);
  const contras = parseList(product.contras).slice(0, 3);

  return (
    <div
      className="rounded-2xl flex flex-col overflow-hidden transition-all duration-200"
      style={{
        background: 'var(--oneui-surface)',
        border: `1px solid ${isBestValue ? 'var(--oneui-primary)' : 'var(--oneui-border)'}`,
        boxShadow: isBestValue ? '0 0 0 2px var(--oneui-primary), var(--oneui-shadow)' : 'var(--oneui-shadow)',
        position: 'relative',
      }}
    >
      {isBestValue && (
        <div
          className="absolute top-3 right-3 z-10 text-xs font-bold px-2.5 py-1 rounded-full"
          style={{ background: 'var(--oneui-primary)', color: 'white' }}
        >
          Mejor valor
        </div>
      )}
      {isHighestScore && !isBestValue && (
        <div
          className="absolute top-3 right-3 z-10 text-xs font-bold px-2.5 py-1 rounded-full"
          style={{ background: '#16a34a', color: 'white' }}
        >
          Mayor puntaje
        </div>
      )}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.image_url}
          alt={product.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_IMG; }}
        />
      </div>
      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold m-0 truncate" style={{ color: 'var(--oneui-text-primary)' }}>
              {product.title}
            </h3>
            {product.brand && (
              <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--oneui-text-secondary)' }}>
                {product.brand}
              </p>
            )}
          </div>
          <ScoreCircle score={product.score} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold" style={{ color: 'var(--oneui-primary)' }}>
            {product.currency === 'USD' ? '$' : product.currency + ' '}{Number(product.price).toFixed(2)}
          </span>
          {product.source_store && (
            <span className="text-xs ml-auto" style={{ color: 'var(--oneui-text-secondary)' }}>
              {product.source_store}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
          <div className="flex items-center gap-1">
            <Stars value={product.rating ?? 0} />
            <span>{product.rating?.toFixed(1) ?? '0.0'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Stars value={product.quality ?? 0} />
            <span className="text-xs">Calidad</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: priorityColors[product.priority] + '20', color: priorityColors[product.priority] }}
          >
            {product.priority}
          </span>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
            style={{ background: statusColors[product.status] + '20', color: statusColors[product.status] }}
          >
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: statusColors[product.status] }} />
            {product.status}
          </span>
        </div>
        {pros.length > 0 && (
          <div>
            <p className="text-xs font-semibold m-0 mb-1" style={{ color: '#16a34a' }}>Pros</p>
            <ul className="m-0 p-0 list-none flex flex-col gap-0.5">
              {pros.map((p, i) => (
                <li key={i} className="text-xs flex items-start gap-1" style={{ color: 'var(--oneui-text-secondary)' }}>
                  <span style={{ color: '#16a34a' }}>+</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {contras.length > 0 && (
          <div>
            <p className="text-xs font-semibold m-0 mb-1" style={{ color: '#dc2626' }}>Contras</p>
            <ul className="m-0 p-0 list-none flex flex-col gap-0.5">
              {contras.map((c, i) => (
                <li key={i} className="text-xs flex items-start gap-1" style={{ color: 'var(--oneui-text-secondary)' }}>
                  <span style={{ color: '#dc2626' }}>-</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
