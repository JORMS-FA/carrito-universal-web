import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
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

  const scoreVal = Math.min(Math.max(product.score ?? 0, 0), 100);
  const r = 16;
  const circ = 2 * Math.PI * r;
  const offset = circ - (scoreVal / 100) * circ;
  const fullStars = Math.floor(product.rating ?? 0);
  const hasHalf = (product.rating ?? 0) - fullStars >= 0.5;
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i < fullStars) return '\u2605';
    if (i === fullStars && hasHalf) return '\u2605';
    return '\u2606';
  }).join('');

  return (
    <a
      href={`/productos/${product.id}`}
      className="rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer no-underline"
      style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.image_url}
          alt={product.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect fill="#f3f4f6" width="400" height="300"/><text fill="#9ca3af" font-family="sans-serif" font-size="18" x="200" y="150" text-anchor="middle" dominant-baseline="middle">Sin imagen</text></svg>'
            );
          }}
        />
        {product.category && (
          <span
            className="absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-sm"
            style={{ background: 'rgba(255,255,255,0.85)', color: 'var(--oneui-primary)' }}
          >
            {product.category}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold m-0 truncate flex-1" style={{ color: 'var(--oneui-text-primary)' }}>
            {product.title}
          </h3>
          <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0">
            <circle cx="18" cy="18" r={r} fill="none" stroke="var(--oneui-border)" strokeWidth="3" />
            <circle cx="18" cy="18" r={r} fill="none" stroke="var(--oneui-primary)" strokeWidth="3" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 18 18)" />
            <text x="18" y="18" textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="bold" fill="var(--oneui-text-primary)">
              {Math.round(scoreVal)}
            </text>
          </svg>
        </div>

        {product.brand && (
          <p className="text-xs m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
            {product.brand}
          </p>
        )}

        <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
          <span>{stars}</span>
          <span className="ml-1">{product.rating?.toFixed(1) ?? '0.0'}</span>
        </div>

        <div className="flex items-center gap-2 mt-auto pt-3">
          <span className="text-lg font-bold" style={{ color: 'var(--oneui-primary)' }}>
            {product.currency === 'USD' ? '$' : product.currency + ' '}{Number(product.price).toFixed(2)}
          </span>
          <span
            className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: priorityColors[product.priority] + '20', color: priorityColors[product.priority] }}
          >
            {product.priority}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--oneui-text-secondary)' }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: statusColors[product.status] ?? '#9ca3af' }} />
          <span>{product.status}</span>
        </div>
      </div>
    </a>
  );
}
