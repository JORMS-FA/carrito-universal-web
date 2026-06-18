import { useState, useMemo } from 'react';
import { useProductStore } from '../../lib/stores/productStore';
import CompareCard from './CompareCard';
import AIRecommendation from './AIRecommendation';

export default function CompareTool() {
  const products = useProductStore((s) => s.products);
  const guestProducts = useProductStore((s) => s.guestProducts);
  const allProducts = useMemo(() => [...products, ...guestProducts], [products, guestProducts]);

  const categories = useMemo(() => {
    const cats = new Set(allProducts.map((p) => p.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [allProducts]);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [comparing, setComparing] = useState(false);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return [];
    return allProducts.filter((p) => p.category === selectedCategory);
  }, [allProducts, selectedCategory]);

  const selectedProducts = useMemo(() => {
    return allProducts.filter((p) => selectedIds.has(p.id));
  }, [allProducts, selectedIds]);

  const bestValueId = useMemo(() => {
    if (selectedProducts.length < 2) return null;
    let best = selectedProducts[0].id;
    let bestRatio = 0;
    for (const p of selectedProducts) {
      if (p.price > 0) {
        const ratio = (p.score || 0) / p.price;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          best = p.id;
        }
      }
    }
    return best;
  }, [selectedProducts]);

  const highestScoreId = useMemo(() => {
    if (selectedProducts.length < 2) return null;
    let best = selectedProducts[0].id;
    let maxScore = 0;
    for (const p of selectedProducts) {
      if ((p.score || 0) > maxScore) {
        maxScore = p.score;
        best = p.id;
      }
    }
    return best;
  }, [selectedProducts]);

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedIds(new Set());
    setComparing(false);
  };

  const handleCompare = () => {
    if (selectedIds.size >= 2) setComparing(true);
  };

  if (allProducts.length === 0) {
    return (
      <div className="rounded-2xl p-8 text-center" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}>
        <p className="m-0" style={{ color: 'var(--oneui-text-secondary)' }}>No hay productos para comparar. Agrega productos primero.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl p-5" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
        <label className="text-sm font-semibold block mb-3" style={{ color: 'var(--oneui-text-primary)' }}>
          Selecciona una categoría
        </label>
        {categories.length === 0 ? (
          <p className="text-sm m-0" style={{ color: 'var(--oneui-text-secondary)' }}>No hay categorías disponibles.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className="text-sm px-3 py-1.5 rounded-full transition-all duration-200 font-medium"
                  style={{
                    background: active ? 'var(--oneui-primary)' : 'transparent',
                    color: active ? 'white' : 'var(--oneui-text-secondary)',
                    border: active ? '1px solid var(--oneui-primary)' : '1px solid var(--oneui-border)',
                    cursor: 'pointer',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedCategory && (
        <div className="rounded-2xl p-5" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold" style={{ color: 'var(--oneui-text-primary)' }}>
              Productos en <span style={{ color: 'var(--oneui-primary)' }}>{selectedCategory}</span>
            </label>
            <span className="text-xs" style={{ color: 'var(--oneui-text-secondary)' }}>
              {selectedIds.size} seleccionados (mín. 2)
            </span>
          </div>
          {filteredProducts.length === 0 ? (
            <p className="text-sm m-0" style={{ color: 'var(--oneui-text-secondary)' }}>No hay productos en esta categoría.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {filteredProducts.map((p) => {
                const checked = selectedIds.has(p.id);
                return (
                  <label
                    key={p.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-150 cursor-pointer"
                    style={{
                      background: checked ? 'var(--oneui-surface-variant)' : 'transparent',
                      border: checked ? '1px solid var(--oneui-primary)' : '1px solid transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProduct(p.id)}
                      className="w-4 h-4 rounded accent-[var(--oneui-primary)]"
                    />
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      <img
                        src={p.image_url}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="#f3f4f6" width="40" height="40"/><text fill="#9ca3af" font-family="sans-serif" font-size="10" x="20" y="22" text-anchor="middle">?</text></svg>'); }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium m-0 truncate" style={{ color: 'var(--oneui-text-primary)' }}>
                        {p.title}
                      </p>
                      <p className="text-xs m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
                        {p.currency === 'USD' ? '$' : p.currency + ' '}{Number(p.price).toFixed(2)} — {p.brand || 'Sin marca'}
                      </p>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: 'var(--oneui-primary)' }}>
                      {p.score ?? 0}/100
                    </span>
                  </label>
                );
              })}
            </div>
          )}
          <button
            onClick={handleCompare}
            disabled={selectedIds.size < 2}
            className="mt-4 w-full px-5 py-2.5 rounded-full font-medium transition-all text-sm"
            style={{
              background: selectedIds.size >= 2 ? 'var(--oneui-primary)' : 'var(--oneui-border)',
              color: selectedIds.size >= 2 ? 'white' : 'var(--oneui-text-secondary)',
              border: 'none',
              cursor: selectedIds.size >= 2 ? 'pointer' : 'not-allowed',
              opacity: selectedIds.size >= 2 ? 1 : 0.6,
            }}
          >
            {selectedIds.size >= 2 ? `Comparar ${selectedIds.size} productos` : 'Selecciona al menos 2 productos'}
          </button>
        </div>
      )}

      {comparing && selectedProducts.length >= 2 && (
        <>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
              Comparación
            </h2>
            <button
              onClick={() => setComparing(false)}
              className="ml-auto text-sm px-3 py-1 rounded-full transition-all"
              style={{ background: 'transparent', border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-secondary)', cursor: 'pointer' }}
            >
              Cerrar comparación
            </button>
          </div>
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${Math.min(selectedProducts.length, 4)}, minmax(0, 1fr))`,
            }}
          >
            {selectedProducts.map((p) => (
              <CompareCard
                key={p.id}
                product={p}
                isBestValue={p.id === bestValueId}
                isHighestScore={p.id === highestScoreId}
              />
            ))}
          </div>
          <AIRecommendation products={selectedProducts} />
        </>
      )}
    </div>
  );
}
