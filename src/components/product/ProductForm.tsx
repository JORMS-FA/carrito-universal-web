import { useState, useCallback } from 'react';
import type { Product, ProductInsert, ProductPriority, ProductStatus } from '../../types';
import { fetchPageHtml, extractProduct } from '../../lib/ai/provider';
import { useSettingsStore } from '../../lib/stores/settingsStore';
import { useProductStore } from '../../lib/stores/productStore';
import { useUIStore } from '../../lib/uiStore';
import CategoryChips from '../ui/CategoryChips';
import URLInput from '../ui/URLInput';

const CURRENCIES = ['$', '€', '£', '¥', 'R$'];
const PRIORITIES: ProductPriority[] = ['Alta', 'Media', 'Baja'];
const STATUSES: ProductStatus[] = ['Por revisar', 'Prioritario', 'En espera', 'Comprado', 'Descartado'];

interface ProductFormProps {
  product?: Product;
}

export default function ProductForm({ product }: ProductFormProps) {
  const user = useUIStore((s) => s.user);
  const addProduct = useProductStore((s) => s.addProduct);
  const addGuestProduct = useProductStore((s) => s.addGuestProduct);
  const storeLoading = useProductStore((s) => s.loading);

  const aiProvider = useSettingsStore((s) => s.aiProvider);
  const aiApiKey = useSettingsStore((s) => s.aiApiKey);
  const aiModel = useSettingsStore((s) => s.aiModel);
  const aiOllamaUrl = useSettingsStore((s) => s.aiOllamaUrl);

  const [url, setUrl] = useState(product?.url ?? '');
  const [title, setTitle] = useState(product?.title ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '');
  const [price, setPrice] = useState(product?.price?.toString() ?? '');
  const [currency, setCurrency] = useState(product?.currency ?? '$');
  const [category, setCategory] = useState(product?.category ?? '');
  const [priority, setPriority] = useState<ProductPriority>(product?.priority ?? 'Media');
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? 'Por revisar');
  const [quality, setQuality] = useState(product?.quality ?? 0);
  const [pros, setPros] = useState(product?.pros ?? '');
  const [contras, setContras] = useState(product?.contras ?? '');
  const [score, setScore] = useState(product?.score?.toString() ?? '');
  const [notes, setNotes] = useState(product?.notes ?? '');
  const [priceAlert, setPriceAlert] = useState(product?.price_alert_enabled ?? false);
  const [priceThreshold, setPriceThreshold] = useState(product?.price_alert_threshold?.toString() ?? '');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleExtract = useCallback(async () => {
    if (!url) return;
    setExtracting(true);
    setExtractError('');
    try {
      const html = await fetchPageHtml(url);
      const result = await extractProduct(
        { provider: aiProvider, apiKey: aiApiKey, model: aiModel, ollamaUrl: aiOllamaUrl },
        url,
        html
      );
      setTitle(result.title || '');
      setBrand(result.brand || '');
      setPrice(result.price?.toString() || '');
      setCurrency(result.currency || '$');
      setCategory(result.category || '');
      setImageUrl(result.imageUrl || '');
      setQuality(result.quality || 0);
      setPros(result.pros || '');
      setContras(result.contras || '');
      setScore(result.score?.toString() || '');
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Error al extraer datos del producto');
    } finally {
      setExtracting(false);
    }
  }, [url, aiProvider, aiApiKey, aiModel, aiOllamaUrl]);

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'El título es obligatorio';
    if (price && parseFloat(price) <= 0) newErrors.price = 'El precio debe ser mayor a 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [title, price]);

  const resetForm = () => {
    setTitle('');
    setBrand('');
    setUrl('');
    setImageUrl('');
    setPrice('');
    setCurrency('$');
    setCategory('');
    setPriority('Media');
    setStatus('Por revisar');
    setQuality(0);
    setPros('');
    setContras('');
    setScore('');
    setNotes('');
    setPriceAlert(false);
    setPriceThreshold('');
    setErrors({});
    setSaveError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaveError('');

    const data: ProductInsert = {
      local_id: null,
      title: title.trim(),
      url: url.trim(),
      brand: brand.trim(),
      image_url: imageUrl.trim(),
      price: price ? parseFloat(price) : 0,
      currency,
      category: category || 'Otros',
      priority,
      status,
      reminder_date: null,
      rating: 0,
      summary_md: '',
      notes: notes.trim(),
      source_store: '',
      comparison_group_id: null,
      quality,
      pros: pros.trim(),
      contras: contras.trim(),
      score: score ? parseInt(score, 10) : 0,
      price_alert_enabled: priceAlert,
      price_alert_threshold: priceThreshold ? parseFloat(priceThreshold) : 0,
      price_history: '',
    };

    try {
      if (user) {
        await addProduct(user.id, data);
      } else {
        addGuestProduct(data);
      }
      resetForm();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error al guardar el producto');
    }
  };

  const renderStars = () => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => setQuality(star)}
          className="p-0.5 transition-colors"
          style={{ color: star <= quality ? 'var(--oneui-primary)' : 'var(--oneui-border)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {saveError && (
        <div
          className="rounded-2xl p-4 text-sm"
          style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
        >
          {saveError}
        </div>
      )}

      {/* URL Extraction Section */}
      <div
        className="rounded-2xl p-6 space-y-4"
        style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
      >
        <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          Extraer producto con IA
        </h2>
        <p className="text-sm m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
          Pega la URL del producto para extraer los datos automáticamente
        </p>
        <URLInput value={url} onChange={setUrl} onExtract={handleExtract} loading={extracting} />
        {extractError && (
          <p className="text-sm m-0" style={{ color: '#dc2626' }}>{extractError}</p>
        )}
      </div>

      {/* Basic Info */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
      >
        <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          Información básica
        </h2>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
            Título <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setErrors((prev) => ({ ...prev, title: '' })); }}
            placeholder="Nombre del producto"
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
            style={{
              background: 'var(--oneui-surface-variant)',
              color: 'var(--oneui-text-primary)',
              border: errors.title ? '1px solid #dc2626' : '1px solid var(--oneui-border)',
            }}
          />
          {errors.title && <p className="text-xs m-0" style={{ color: '#dc2626' }}>{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Marca</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Marca del producto"
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
              style={{
                background: 'var(--oneui-surface-variant)',
                color: 'var(--oneui-text-primary)',
                border: '1px solid var(--oneui-border)',
              }}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
              style={{
                background: 'var(--oneui-surface-variant)',
                color: 'var(--oneui-text-primary)',
                border: '1px solid var(--oneui-border)',
              }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>URL de imagen</label>
          <div className="flex gap-3 items-start">
            <div className="flex-1 space-y-1.5">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://ejemplo.com/imagen.jpg"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  background: 'var(--oneui-surface-variant)',
                  color: 'var(--oneui-text-primary)',
                  border: '1px solid var(--oneui-border)',
                }}
              />
            </div>
            {imageUrl && (
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border" style={{ borderColor: 'var(--oneui-border)' }}>
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
              Precio
            </label>
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{
                  background: 'var(--oneui-surface-variant)',
                  color: 'var(--oneui-text-primary)',
                  border: '1px solid var(--oneui-border)',
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => { setPrice(e.target.value); setErrors((prev) => ({ ...prev, price: '' })); }}
                placeholder="0.00"
                className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  background: 'var(--oneui-surface-variant)',
                  color: 'var(--oneui-text-primary)',
                  border: errors.price ? '1px solid #dc2626' : '1px solid var(--oneui-border)',
                }}
              />
            </div>
            {errors.price && <p className="text-xs m-0" style={{ color: '#dc2626' }}>{errors.price}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Score (1-100)</label>
            <input
              type="number"
              min="1"
              max="100"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
              style={{
                background: 'var(--oneui-surface-variant)',
                color: 'var(--oneui-text-primary)',
                border: '1px solid var(--oneui-border)',
              }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Categoría</label>
          <CategoryChips selected={category} onChange={setCategory} />
        </div>
      </div>

      {/* Classification */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
      >
        <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          Clasificación
        </h2>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Prioridad</label>
          <div className="flex gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className="flex-1 text-sm font-medium px-4 py-2 rounded-full transition-all duration-200"
                style={{
                  background: priority === p ? 'var(--oneui-primary)' : 'var(--oneui-surface-variant)',
                  color: priority === p ? 'white' : 'var(--oneui-text-secondary)',
                  border: priority === p ? '1px solid var(--oneui-primary)' : '1px solid var(--oneui-border)',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Estado</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={{
              background: 'var(--oneui-surface-variant)',
              color: 'var(--oneui-text-primary)',
              border: '1px solid var(--oneui-border)',
            }}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Calidad</label>
          {renderStars()}
        </div>
      </div>

      {/* Pros & Cons */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
      >
        <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          Pros y Contras
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Pros</label>
            <textarea
              value={pros}
              onChange={(e) => setPros(e.target.value)}
              placeholder="Separados por coma: durable, económico, rápido"
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all duration-200"
              style={{
                background: 'var(--oneui-surface-variant)',
                color: 'var(--oneui-text-primary)',
                border: '1px solid var(--oneui-border)',
              }}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Contras</label>
            <textarea
              value={contras}
              onChange={(e) => setContras(e.target.value)}
              placeholder="Separados por coma: caro, pesado, ruidoso"
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all duration-200"
              style={{
                background: 'var(--oneui-surface-variant)',
                color: 'var(--oneui-text-primary)',
                border: '1px solid var(--oneui-border)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Additional */}
      <div
        className="rounded-2xl p-6 space-y-5"
        style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
      >
        <h2 className="text-lg font-semibold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          Información adicional
        </h2>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Notas</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas adicionales sobre el producto"
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all duration-200"
            style={{
              background: 'var(--oneui-surface-variant)',
              color: 'var(--oneui-text-primary)',
              border: '1px solid var(--oneui-border)',
            }}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
              Alerta de precio
            </label>
            <button
              type="button"
              onClick={() => setPriceAlert(!priceAlert)}
              className="relative w-11 h-6 rounded-full transition-colors duration-200"
              style={{ background: priceAlert ? 'var(--oneui-primary)' : 'var(--oneui-border)' }}
            >
              <span
                className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
                style={{ transform: priceAlert ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </button>
          </div>
          {priceAlert && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
                Precio umbral
              </label>
              <input
                type="number"
                step="0.01"
                value={priceThreshold}
                onChange={(e) => setPriceThreshold(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  background: 'var(--oneui-surface-variant)',
                  color: 'var(--oneui-text-primary)',
                  border: '1px solid var(--oneui-border)',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={storeLoading}
          className="text-sm font-medium px-8 py-3 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
          style={{
            background: 'var(--oneui-primary)',
            color: 'white',
          }}
        >
          {storeLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Guardando...
            </span>
          ) : (
            'Guardar producto'
          )}
        </button>
      </div>
    </form>
  );
}
