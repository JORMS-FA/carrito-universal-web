import { useState } from 'react';
import { useUIStore } from '../../lib/uiStore';
import { signInWithEmail, signUpWithEmail, signInWithGoogle } from '../../lib/auth';

type AuthTab = 'login' | 'signup';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen } = useUIStore();
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setError('');
    setLoading(false);
  };

  const handleClose = () => {
    setAuthModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      await signInWithGoogle();
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Error al iniciar con Google');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={handleClose} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
          style={{ background: 'var(--oneui-surface)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative p-6 pb-0">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-[var(--oneui-surface-variant)] transition-colors"
              style={{ color: 'var(--oneui-text-secondary)' }}
              aria-label="Cerrar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <span className="text-3xl">🛒</span>
              <h2 className="text-xl font-bold mt-2" style={{ color: 'var(--oneui-text-primary)' }}>
                {tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--oneui-text-secondary)' }}>
                {tab === 'login' ? 'Accede a tu cuenta' : 'Regístrate para empezar a comprar'}
              </p>
            </div>

            <div className="flex rounded-xl p-1 mb-6" style={{ background: 'var(--oneui-surface-variant)' }}>
              <button
                onClick={() => { setTab('login'); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === 'login' ? 'shadow-sm' : ''
                }`}
                style={{
                  background: tab === 'login' ? 'var(--oneui-surface)' : 'transparent',
                  color: 'var(--oneui-text-primary)',
                }}
              >
                Iniciar sesión
              </button>
              <button
                onClick={() => { setTab('signup'); setError(''); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === 'signup' ? 'shadow-sm' : ''
                }`}
                style={{
                  background: tab === 'signup' ? 'var(--oneui-surface)' : 'transparent',
                  color: 'var(--oneui-text-primary)',
                }}
              >
                Crear cuenta
              </button>
            </div>
          </div>

          <div className="px-6 pb-6">
            {error && (
              <div className="mb-4 p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2"
                  style={{
                    background: 'var(--oneui-surface-variant)',
                    color: 'var(--oneui-text-primary)',
                    border: '1px solid var(--oneui-border)',
                    ringColor: 'var(--oneui-primary)',
                  }}
                  placeholder="tu@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2"
                  style={{
                    background: 'var(--oneui-surface-variant)',
                    color: 'var(--oneui-text-primary)',
                    border: '1px solid var(--oneui-border)',
                  }}
                  placeholder="••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50"
                style={{ background: 'var(--oneui-primary)', color: 'white' }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {tab === 'login' ? 'Iniciando sesión...' : 'Creando cuenta...'}
                  </span>
                ) : (
                  tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'
                )}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: 'var(--oneui-border)' }} />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3" style={{ background: 'var(--oneui-surface)', color: 'var(--oneui-text-secondary)' }}>
                  o continúa con
                </span>
              </div>
            </div>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-3 transition-all hover:bg-[var(--oneui-surface-variant)] disabled:opacity-50"
              style={{ border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continuar con Google
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
