import type { Product } from '../../types';
import { useCartStore } from '../../lib/cartStore';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const inStock = product.stock > 0;

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
      style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.image_url}
          alt={product.name}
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
        {!inStock && (
          <span
            className="absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(220,38,38,0.9)', color: 'white' }}
          >
            Agotado
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="text-base font-semibold m-0 truncate" style={{ color: 'var(--oneui-text-primary)' }}>
          {product.name}
        </h3>
        <p className="text-sm leading-relaxed line-clamp-2 m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
          {product.description}
        </p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-lg font-bold" style={{ color: 'var(--oneui-primary)' }}>
            ${product.price.toFixed(2)}
          </span>
          <button
            onClick={() => addItem(product)}
            disabled={!inStock}
            className="text-sm font-medium px-4 py-2 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
            style={{
              background: inStock ? 'var(--oneui-primary)' : 'var(--oneui-border)',
              color: 'white',
            }}
          >
            {inStock ? 'Añadir' : 'Agotado'}
          </button>
        </div>
      </div>
    </div>
  );
}
