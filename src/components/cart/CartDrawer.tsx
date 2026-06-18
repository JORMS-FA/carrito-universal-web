import { useCartStore } from '../../lib/cartStore';
import { useUIStore } from '../../lib/uiStore';
import type { Product } from '../../types';
import CartItemRow from './CartItemRow';

interface CartDrawerProps {
  products: Product[];
}

export default function CartDrawer({ products }: CartDrawerProps) {
  const { items, clearCart } = useCartStore();
  const { cartDrawerOpen, setCartDrawerOpen } = useUIStore();

  const productMap = new Map(products.map((p) => [p.id, p]));
  const total = items.reduce((sum, item) => {
    return sum + item.price_at_addition * item.quantity;
  }, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity"
          onClick={() => setCartDrawerOpen(false)}
        />
      )}

      <div
        className="fixed top-0 right-0 z-50 h-full w-full max-w-md transform transition-transform duration-300 ease-in-out shadow-2xl"
        style={{
          background: 'var(--oneui-surface)',
          transform: cartDrawerOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        <div className="flex flex-col h-full">
          <div
            className="flex items-center justify-between px-5 py-4 border-b"
            style={{ borderColor: 'var(--oneui-border)' }}
          >
            <h2 className="text-lg font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
              Tu Carrito
              {totalItems > 0 && (
                <span className="ml-2 text-sm font-normal" style={{ color: 'var(--oneui-text-secondary)' }}>
                  ({totalItems} {totalItems === 1 ? 'artículo' : 'artículos'})
                </span>
              )}
            </h2>
            <button
              onClick={() => setCartDrawerOpen(false)}
              className="p-1.5 rounded-lg hover:bg-[var(--oneui-surface-variant)] transition-colors"
              aria-label="Cerrar carrito"
              style={{ color: 'var(--oneui-text-primary)' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} style={{ color: 'var(--oneui-secondary)' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                <p className="text-base font-medium m-0" style={{ color: 'var(--oneui-text-primary)' }}>
                  Tu carrito está vacío
                </p>
                <p className="text-sm mt-1" style={{ color: 'var(--oneui-text-secondary)' }}>
                  Agrega productos para empezar a comprar
                </p>
              </div>
            ) : (
              <div className="py-2">
                {items.map((item) => (
                  <CartItemRow
                    key={item.product_id}
                    item={item}
                    product={productMap.get(item.product_id)}
                  />
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div
              className="border-t px-5 py-4 space-y-3"
              style={{ borderColor: 'var(--oneui-border)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
                  Total
                </span>
                <span className="text-xl font-bold" style={{ color: 'var(--oneui-primary)' }}>
                  ${total.toFixed(2)}
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={clearCart}
                  className="flex-1 text-sm px-4 py-2.5 rounded-full border transition-colors"
                  style={{ borderColor: 'var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
                >
                  Vaciar carrito
                </button>
                <button
                  className="flex-1 text-sm px-4 py-2.5 rounded-full font-medium transition-all hover:opacity-90"
                  style={{ background: 'var(--oneui-primary)', color: 'white' }}
                >
                  Pagar ahora
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
