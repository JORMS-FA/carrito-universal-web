import { useEffect } from 'react';
import { useCartStore } from '../../lib/cartStore';
import { useUIStore } from '../../lib/uiStore';
import { supabase } from '../../lib/supabase';
import { signOut } from '../../lib/auth';
import ThemeToggle from '../ui/ThemeToggle';

export default function Header() {
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const { user, setUser, setAuthModalOpen, setCartDrawerOpen, guestMode, setGuestMode } = useUIStore();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener?.subscription.unsubscribe();
  }, [setUser]);

  const handleLogout = async () => {
    await signOut();
    setUser(null);
  };

  const handleExitGuest = () => {
    setGuestMode(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--oneui-surface)] border-b border-[var(--oneui-border)] shadow-sm backdrop-blur-sm bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <a href="/" className="flex items-center gap-2 text-xl font-bold no-underline" style={{ color: 'var(--oneui-text-primary)' }}>
            <span className="text-2xl" aria-hidden="true">🛒</span>
            <span className="hidden sm:inline">Carrito Universal</span>
          </a>
          <nav className="flex gap-6 text-sm font-medium">
            <a href="/" className="hover:opacity-80 transition-opacity no-underline" style={{ color: 'var(--oneui-text-primary)' }}>
              Inicio
            </a>
            <a href="/" className="hover:opacity-80 transition-opacity no-underline" style={{ color: 'var(--oneui-text-secondary)' }}>
              Productos
            </a>
            <a href="/productos/nuevo" className="hover:opacity-80 transition-opacity no-underline" style={{ color: 'var(--oneui-text-secondary)' }}>
              + Nuevo
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          <button
            onClick={() => setCartDrawerOpen(true)}
            className="relative p-2 rounded-full hover:bg-[var(--oneui-surface-variant)] transition-colors"
            aria-label="Abrir carrito"
            style={{ color: 'var(--oneui-text-primary)' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm hidden md:inline" style={{ color: 'var(--oneui-text-secondary)' }}>
                {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm px-3 py-1.5 rounded-lg border border-[var(--oneui-border)] hover:bg-[var(--oneui-surface-variant)] transition-colors"
                style={{ color: 'var(--oneui-text-primary)' }}
              >
                Salir
              </button>
            </div>
          ) : guestMode ? (
            <div className="flex items-center gap-3">
              <span
                className="text-xs px-2 py-1 rounded-full font-medium"
                style={{ background: 'var(--oneui-primary)', color: 'white', opacity: 0.8 }}
              >
                Modo invitado
              </span>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="text-sm px-3 py-1.5 rounded-lg border border-[var(--oneui-border)] hover:bg-[var(--oneui-surface-variant)] transition-colors"
                style={{ color: 'var(--oneui-text-primary)' }}
              >
                Iniciar sesión
              </button>
              <button
                onClick={handleExitGuest}
                className="text-sm px-3 py-1.5 rounded-lg border border-[var(--oneui-border)] hover:bg-[var(--oneui-surface-variant)] transition-colors"
                style={{ color: 'var(--oneui-text-secondary)' }}
              >
                Salir
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-sm px-4 py-2 rounded-full font-medium transition-all hover:opacity-90"
              style={{ background: 'var(--oneui-primary)', color: 'white' }}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
