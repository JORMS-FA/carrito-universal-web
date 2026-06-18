import type { Product, CartItem } from '../../types';
import { useCartStore } from '../../lib/cartStore';

interface CartItemRowProps {
  item: CartItem;
  product?: Product;
}

export default function CartItemRow({ item, product }: CartItemRowProps) {
  const { updateQuantity, removeItem } = useCartStore();

  if (!product) return null;

  const lineTotal = item.price_at_addition * item.quantity;

  return (
    <div className="flex gap-3 py-3 border-b border-[var(--oneui-border)]">
      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,' + encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect fill="#f3f4f6" width="64" height="64"/><text fill="#9ca3af" font-family="sans-serif" font-size="10" x="32" y="34" text-anchor="middle">N/A</text></svg>'
            );
          }}
        />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium truncate m-0" style={{ color: 'var(--oneui-text-primary)' }}>
          {product.name}
        </h4>
        <p className="text-xs mt-0.5 m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
          ${item.price_at_addition.toFixed(2)} c/u
        </p>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-sm font-medium transition-colors hover:bg-[var(--oneui-surface-variant)]"
              style={{ color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
            >
              −
            </button>
            <span className="w-8 text-center text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-sm font-medium transition-colors hover:bg-[var(--oneui-surface-variant)]"
              style={{ color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold" style={{ color: 'var(--oneui-primary)' }}>
              ${lineTotal.toFixed(2)}
            </span>
            <button
              onClick={() => removeItem(item.product_id)}
              className="p-1 rounded-lg hover:bg-red-50 transition-colors"
              aria-label="Eliminar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="#ef4444" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
