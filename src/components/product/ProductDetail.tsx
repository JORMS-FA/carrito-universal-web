import { useState, useEffect, useCallback } from 'react';
import { useProductStore } from '../../lib/stores/productStore';
import { useUIStore } from '../../lib/uiStore';
import type { Product } from '../../types';
import PriceChart from './PriceChart';

interface ProductDetailProps {
  id: string;
}

const TABS = [
  { key: 'ficha', label: 'Ficha IA' },
  { key: 'especificaciones', label: 'Especificaciones' },
  { key: 'precios', label: 'Precios' },
  { key: 'ajustes', label: 'Ajustes' },
];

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

function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" style="color:var(--oneui-primary);text-decoration:underline;">$1</a>')
    .replace(/\n/g, '<br/>');
}

function StarRating({ rating, size = 18 }: { rating: number; size?: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i < full || (i === full && half) ? 'var(--oneui-primary)' : 'var(--oneui-border)'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
      <span className="ml-1.5 text-sm font-medium" style={{ color: 'var(--oneui-text-secondary)' }}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

function ScoreRing({ score, size = 72 }: { score: number; size?: number }) {
  const val = Math.min(Math.max(score ?? 0, 0), 100);
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (val / 100) * circ;
  const cx = size / 2;
  const cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--oneui-border)" strokeWidth="6" />
      <circle
        cx={cx} cy={cy} r={r} fill="none" stroke="var(--oneui-primary)"
        strokeWidth="6" strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
        fontSize={size * 0.28} fontWeight="bold" fill="var(--oneui-text-primary)">
        {Math.round(val)}
      </text>
    </svg>
  );
}

function Skeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-6">
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
        <div className="aspect-[16/9] bg-gray-200" />
        <div className="p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="flex gap-4">
            <div className="h-10 bg-gray-200 rounded w-24" />
            <div className="h-10 bg-gray-200 rounded w-24" />
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 bg-gray-200 rounded-full flex-1" />
        ))}
      </div>
    </div>
  );
}

export default function ProductDetail({ id }: ProductDetailProps) {
  const user = useUIStore((s) => s.user);
  const products = useProductStore((s) => s.products);
  const guestProducts = useProductStore((s) => s.guestProducts);
  const loading = useProductStore((s) => s.loading);
  const getProductById = useProductStore((s) => s.getProductById);
  const fetchProducts = useProductStore((s) => s.fetchProducts);
  const updateProduct = useProductStore((s) => s.updateProduct);
  const updateGuestProduct = useProductStore((s) => s.updateGuestProduct);
  const deleteProduct = useProductStore((s) => s.deleteProduct);
  const deleteGuestProduct = useProductStore((s) => s.deleteGuestProduct);
  const addGuestProduct = useProductStore((s) => s.addGuestProduct);

  const [activeTab, setActiveTab] = useState('ficha');
  const [resolved, setResolved] = useState<Product | null | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [alertThreshold, setAlertThreshold] = useState('');

  useEffect(() => {
    if (user && products.length === 0 && !loading) {
      fetchProducts(user.id);
    }
  }, [user, products.length, loading, fetchProducts]);

  useEffect(() => {
    const p = getProductById(id) ?? guestProducts.find((g) => g.id === id);
    setResolved(p ?? null);
    if (p) {
      setAlertEnabled(p.price_alert_enabled);
      setAlertThreshold(p.price_alert_threshold?.toString() ?? '');
    }
  }, [id, getProductById, guestProducts]);

  useEffect(() => {
    if (resolved) {
      setAlertEnabled(resolved.price_alert_enabled);
      setAlertThreshold(resolved.price_alert_threshold?.toString() ?? '');
    }
  }, [resolved]);

  const handleSaveAlert = useCallback(() => {
    if (!resolved) return;
    const updates = {
      price_alert_enabled: alertEnabled,
      price_alert_threshold: alertThreshold ? parseFloat(alertThreshold) : 0,
    };
    if (user) {
      updateProduct(resolved.id, updates);
    } else {
      updateGuestProduct(resolved.id, updates);
    }
  }, [resolved, alertEnabled, alertThreshold, user, updateProduct, updateGuestProduct]);

  const handleDelete = useCallback(async () => {
    if (!resolved) return;
    if (user) {
      await deleteProduct(resolved.id);
    } else {
      deleteGuestProduct(resolved.id);
    }
    window.location.href = '/';
  }, [resolved, user, deleteProduct, deleteGuestProduct]);

  const handleDuplicate = useCallback(() => {
    if (!resolved) return;
    const dup = {
      title: resolved.title + ' (copia)',
      url: resolved.url,
      brand: resolved.brand,
      image_url: resolved.image_url,
      price: resolved.price,
      currency: resolved.currency,
      category: resolved.category,
      priority: resolved.priority,
      status: 'Por revisar' as const,
      reminder_date: null,
      rating: 0,
      summary_md: resolved.summary_md,
      notes: '',
      source_store: resolved.source_store,
      comparison_group_id: null,
      quality: resolved.quality,
      pros: resolved.pros,
      contras: resolved.contras,
      score: resolved.score,
      price_alert_enabled: false,
      price_alert_threshold: 0,
      price_history: '',
    };
    if (user) {
      addGuestProduct(dup);
    } else {
      addGuestProduct(dup);
    }
    window.location.href = '/';
  }, [resolved, user, addGuestProduct]);

  const handleShare = useCallback(async () => {
    if (!resolved) return;
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [resolved]);

  const formatCurrency = (price: number, currency: string) => {
    if (currency === 'USD' || currency === '$') return '$' + price.toFixed(2);
    return price.toFixed(2) + ' ' + currency;
  };

  if (resolved === undefined) return <Skeleton />;

  if (resolved === null) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="rounded-2xl p-12" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-xl font-semibold m-0 mb-2" style={{ color: 'var(--oneui-text-primary)' }}>Producto no encontrado</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--oneui-text-secondary)' }}>El producto que buscas no existe o ha sido eliminado.</p>
          <a
            href="/"
            className="inline-block text-sm font-medium px-6 py-2.5 rounded-full transition-all hover:opacity-90 no-underline"
            style={{ background: 'var(--oneui-primary)', color: 'white' }}
          >
            Volver al inicio
          </a>
        </div>
      </div>
    );
  }

  const product = resolved;
  const scoreVal = Math.min(Math.max(product.score ?? 0, 0), 100);

  const tabContent = () => {
    switch (activeTab) {
      case 'ficha':
        return (
          <div className="space-y-6">
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
              <div className="relative aspect-[16/9] bg-gray-100">
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent(
                      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect fill="#f3f4f6" width="800" height="450"/><text fill="#9ca3af" font-family="sans-serif" font-size="24" x="400" y="225" text-anchor="middle" dominant-baseline="middle">Sin imagen</text></svg>'
                    );
                  }}
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  {product.category && (
                    <span className="text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm" style={{ background: 'rgba(255,255,255,0.85)', color: 'var(--oneui-primary)' }}>
                      {product.category}
                    </span>
                  )}
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm" style={{ background: priorityColors[product.priority] + '20', color: priorityColors[product.priority] }}>
                    {product.priority}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>{product.title}</h1>
                    {product.brand && (
                      <p className="text-sm mt-1 m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
                        {product.brand}
                        {product.source_store && <span> &middot; {product.source_store}</span>}
                      </p>
                    )}
                  </div>
                  <ScoreRing score={scoreVal} size={72} />
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold" style={{ color: 'var(--oneui-primary)' }}>
                    {formatCurrency(product.price, product.currency)}
                  </span>
                  {product.price_history && (() => {
                    const entries = product.price_history.split(',').filter(Boolean);
                    if (entries.length > 0) {
                      const lastPrice = parseFloat(entries[entries.length - 1].split(':')[1]);
                      if (!isNaN(lastPrice) && lastPrice !== product.price) {
                        return (
                          <span className="text-sm line-through" style={{ color: 'var(--oneui-text-secondary)' }}>
                            {formatCurrency(lastPrice, product.currency)}
                          </span>
                        );
                      }
                    }
                    return null;
                  })()}
                </div>

                <StarRating rating={product.rating ?? 0} />

                {product.summary_md && (
                  <div
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--oneui-text-primary)' }}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(product.summary_md) }}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {product.pros && (
                    <div>
                      <p className="text-sm font-semibold mb-2" style={{ color: 'var(--oneui-text-primary)' }}>Pros</p>
                      <ul className="space-y-1.5 m-0 list-none p-0">
                        {product.pros.split(',').map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#16a34a">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                            </svg>
                            {item.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {product.contras && (
                    <div>
                      <p className="text-sm font-semibold mb-2" style={{ color: 'var(--oneui-text-primary)' }}>Contras</p>
                      <ul className="space-y-1.5 m-0 list-none p-0">
                        {product.contras.split(',').map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#dc2626">
                              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                            </svg>
                            {item.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'especificaciones':
        return (
          <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
            <div className="p-6">
              <h2 className="text-lg font-semibold m-0 mb-5" style={{ color: 'var(--oneui-text-primary)' }}>Especificaciones del producto</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                <SpecRow label="Título" value={product.title} fullWidth />
                <SpecRow label="Calidad" value={<StarRating rating={product.quality ?? 0} />} />
                <SpecRow label="Score" value={
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full" style={{ background: 'var(--oneui-surface-variant)' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: scoreVal + '%', background: 'var(--oneui-primary)' }} />
                    </div>
                    <span className="text-xs font-semibold">{Math.round(scoreVal)}/100</span>
                  </div>
                } />
                <SpecRow label="Estado" value={
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full" style={{ background: statusColors[product.status] + '20', color: statusColors[product.status] }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: statusColors[product.status] }} />
                    {product.status}
                  </span>
                } />
                <SpecRow label="Prioridad" value={
                  <span className="inline-flex text-xs font-semibold px-3 py-1 rounded-full" style={{ background: priorityColors[product.priority] + '20', color: priorityColors[product.priority] }}>
                    {product.priority}
                  </span>
                } />
                <SpecRow label="Categoría" value={product.category || '—'} />
                <SpecRow label="Marca" value={product.brand || '—'} />
                <SpecRow label="Tienda" value={product.source_store || '—'} />
                <SpecRow label="URL" value={
                  product.url ? (
                    <a href={product.url} target="_blank" rel="noopener noreferrer"
                      className="text-sm underline truncate block max-w-[250px]"
                      style={{ color: 'var(--oneui-primary)' }}>
                      {product.url}
                    </a>
                  ) : '—'
                } fullWidth />
                {product.notes && <SpecRow label="Notas" value={product.notes} fullWidth />}
              </div>
            </div>
          </div>
        );

      case 'precios':
        return (
          <div className="space-y-6">
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
              <div className="p-6">
                <div className="flex items-baseline justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>Historial de precios</h2>
                    <p className="text-xs mt-1 m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
                      Precio actual: <strong style={{ color: 'var(--oneui-primary)' }}>{formatCurrency(product.price, product.currency)}</strong>
                    </p>
                  </div>
                </div>
                <PriceChart priceHistory={product.price_history} currentPrice={product.price} currency={product.currency} />
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
              <div className="p-6 space-y-4">
                <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>Alerta de precio</h2>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--oneui-text-primary)' }}>Notificarme cuando baje de precio</span>
                  <button
                    onClick={() => setAlertEnabled(!alertEnabled)}
                    className="relative w-11 h-6 rounded-full transition-colors duration-200"
                    style={{ background: alertEnabled ? 'var(--oneui-primary)' : 'var(--oneui-border)' }}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
                      style={{ transform: alertEnabled ? 'translateX(20px)' : 'translateX(0)' }}
                    />
                  </button>
                </div>
                {alertEnabled && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
                      Precio umbral
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={alertThreshold}
                        onChange={(e) => setAlertThreshold(e.target.value)}
                        placeholder="0.00"
                        className="flex-1 px-4 py-2 rounded-xl text-sm outline-none transition-all"
                        style={{
                          background: 'var(--oneui-surface-variant)',
                          color: 'var(--oneui-text-primary)',
                          border: '1px solid var(--oneui-border)',
                        }}
                      />
                      <button
                        onClick={handleSaveAlert}
                        className="text-sm font-medium px-5 py-2 rounded-xl transition-all hover:opacity-90"
                        style={{ background: 'var(--oneui-primary)', color: 'white' }}
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'ajustes':
        return (
          <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
            <div className="p-6 space-y-3">
              <h2 className="text-lg font-semibold m-0 mb-4" style={{ color: 'var(--oneui-text-primary)' }}>Acciones</h2>

              <ActionButton
                label="Editar producto"
                sublabel="Modificar los datos del producto"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                }
                onClick={() => window.location.href = '/productos/nuevo'}
              />

              <ActionButton
                label={copied ? '¡Enlace copiado!' : 'Compartir producto'}
                sublabel="Copiar enlace del producto"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                }
                onClick={handleShare}
              />

              <ActionButton
                label="Ir a tienda"
                sublabel="Abrir URL del producto en nueva pestaña"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                }
                onClick={() => product.url && window.open(product.url, '_blank', 'noopener')}
                disabled={!product.url}
              />

              <ActionButton
                label="Duplicar producto"
                sublabel="Crear una copia del producto"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                }
                onClick={handleDuplicate}
              />

              <hr style={{ borderColor: 'var(--oneui-border)', margin: '1rem 0' }} />

              {deleteConfirm ? (
                <div className="rounded-2xl p-4 space-y-3" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                  <p className="text-sm font-medium m-0" style={{ color: '#dc2626' }}>
                    ¿Eliminar este producto? Esta acción no se puede deshacer.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleDelete}
                      className="text-sm font-medium px-5 py-2 rounded-xl transition-all hover:opacity-90"
                      style={{ background: '#dc2626', color: 'white' }}
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(false)}
                      className="text-sm font-medium px-5 py-2 rounded-xl transition-all"
                      style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-primary)' }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <ActionButton
                  label="Eliminar producto"
                  sublabel="Eliminar permanentemente este producto"
                  icon={
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  }
                  onClick={() => setDeleteConfirm(true)}
                  danger
                />
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-2">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-sm no-underline hover:opacity-80 transition-opacity"
          style={{ color: 'var(--oneui-text-secondary)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver
        </a>
      </div>

      <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="text-sm font-medium px-5 py-2.5 rounded-full transition-all duration-200 whitespace-nowrap"
            style={{
              background: activeTab === tab.key ? 'var(--oneui-primary)' : 'var(--oneui-surface)',
              color: activeTab === tab.key ? 'white' : 'var(--oneui-text-secondary)',
              border: activeTab === tab.key ? '1px solid var(--oneui-primary)' : '1px solid var(--oneui-border)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tabContent()}
    </div>
  );
}

function SpecRow({ label, value, fullWidth }: { label: string; value: React.ReactNode; fullWidth?: boolean }) {
  return (
    <div className={fullWidth ? 'sm:col-span-2' : ''}>
      <span className="block text-xs font-medium mb-1" style={{ color: 'var(--oneui-text-secondary)' }}>{label}</span>
      <div className="text-sm" style={{ color: 'var(--oneui-text-primary)' }}>{value}</div>
    </div>
  );
}

function ActionButton({
  label,
  sublabel,
  icon,
  onClick,
  disabled,
  danger,
}: {
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--oneui-surface-variant)]"
      style={{ background: 'transparent', border: '1px solid var(--oneui-border)' }}
    >
      <span className="shrink-0" style={{ color: danger ? '#dc2626' : 'var(--oneui-text-secondary)' }}>
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <span className="block text-sm font-medium" style={{ color: danger ? '#dc2626' : 'var(--oneui-text-primary)' }}>
          {label}
        </span>
        <span className="block text-xs mt-0.5" style={{ color: 'var(--oneui-text-secondary)' }}>
          {sublabel}
        </span>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: 'var(--oneui-text-secondary)' }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
