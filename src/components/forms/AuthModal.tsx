import { useState, useRef, useEffect } from 'react';
import { useUIStore } from '../../lib/uiStore';
import { useAuthStore } from '../../lib/stores/authStore';
import { useProductStore } from '../../lib/stores/productStore';
import { signInWithEmail, signUpWithEmail, signInWithGoogle, migrateGuestSession } from '../../lib/auth';

type AuthTab = 'login' | 'signup' | 'guest';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, user, setGuestMode } = useUIStore();
  const { setGuestMode: setAuthGuestMode } = useAuthStore();
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [visible, setVisible] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  const guestProducts = useProductStore((s) => s.guestProducts);
  const migrateGuestProducts = useProductStore((s) => s.migrateGuestProducts);

  useEffect(() => {
    if (authModalOpen) {
      setVisible(true);
      setTimeout(() => emailRef.current?.focus(), 400);
    } else {
      const timer = setTimeout(() => setVisible(false), 200);
      return () => clearTimeout(timer);
    }
    resetForm();
  }, [authModalOpen]);

  if (!visible && !authModalOpen) return null;

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setError('');
    setLoading(false);
    setShowPassword(false);
    setFocusedField(null);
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
      let userId: string | undefined;
      if (tab === 'login') {
        const data = await signInWithEmail(email, password);
        userId = data.user?.id;
      } else {
        const data = await signUpWithEmail(email, password);
        userId = data.user?.id;
      }
      if (userId && guestProducts.length > 0) {
        await migrateGuestSession(userId);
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

  const handleGuestContinue = () => {
    setAuthGuestMode();
    setGuestMode(true);
    handleClose();
  };

  const handleMigrate = async () => {
    if (!user) {
      setError('Inicia sesión primero para migrar tus productos.');
      return;
    }
    await migrateGuestProducts(user.id);
    setError('');
  };

  const switchTab = (newTab: AuthTab) => {
    setTab(newTab);
    setError('');
    resetForm();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ animation: `${authModalOpen ? 'fadeIn' : 'fadeOut'} 0.3s ease` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-md" onClick={handleClose} />

      <div
        className="relative w-full max-w-md animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          style={{
            background: 'var(--oneui-surface)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--oneui-primary)] to-transparent opacity-60" />

          <button
            onClick={handleClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200 group"
            style={{ color: 'var(--oneui-text-secondary)' }}
            aria-label="Cerrar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="px-8 pt-10 pb-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 animate-float" style={{ background: 'linear-gradient(135deg, var(--oneui-primary), var(--oneui-primary-variant))' }}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
              {tab === 'login' ? 'Bienvenido de vuelta' : tab === 'signup' ? 'Crear cuenta' : 'Modo invitado'}
            </h2>
            <p className="text-sm mt-2 m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
              {tab === 'login' ? 'Inicia sesión para continuar' : tab === 'signup' ? 'Regístrate para empezar' : 'Explora sin compromiso'}
            </p>
          </div>

          <div className="px-8 pb-2">
            <div className="flex relative bg-black/5 dark:bg-white/10 rounded-2xl p-1.5">
              <div
                className="absolute top-1.5 bottom-1.5 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: '33.333%',
                  background: 'var(--oneui-primary)',
                  left: tab === 'login' ? '0.375rem' : tab === 'signup' ? 'calc(33.333% + 0.125rem)' : 'calc(66.666% - 0.125rem)',
                  opacity: 0.15,
                }}
              />
              {(['login', 'signup', 'guest'] as AuthTab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => switchTab(t)}
                  className="flex-1 relative z-10 py-2.5 text-sm font-medium rounded-xl transition-all duration-200"
                  style={{
                    color: tab === t ? 'var(--oneui-primary)' : 'var(--oneui-text-secondary)',
                    fontWeight: tab === t ? 600 : 400,
                  }}
                >
                  {t === 'login' ? 'Acceder' : t === 'signup' ? 'Registro' : 'Invitado'}
                </button>
              ))}
            </div>
          </div>

          <div className="px-8 pb-8 pt-4">
            {error && (
              <div
                className="mb-5 p-3.5 rounded-2xl text-sm flex items-start gap-3 animate-slide-down"
                style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.15)' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {tab === 'guest' ? (
              <div className="space-y-5 animate-slide-up">
                <div
                  className="p-6 rounded-2xl text-center space-y-4 border border-dashed"
                  style={{ borderColor: 'var(--oneui-border)', background: 'var(--oneui-surface-variant)' }}
                >
                  <div className="flex justify-center gap-2">
                    {['🔍', '📋', '📊'].map((emoji, i) => (
                      <span
                        key={emoji}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-lg"
                        style={{ background: 'var(--oneui-surface)', animation: `slideUp 0.3s ease ${i * 0.1}s both` }}
                      >
                        {emoji}
                      </span>
                    ))}
                  </div>
                  <div>
                    <p className="text-sm font-medium m-0" style={{ color: 'var(--oneui-text-primary)' }}>
                      Explora sin límites
                    </p>
                    <p className="text-xs mt-2 m-0 leading-relaxed" style={{ color: 'var(--oneui-text-secondary)' }}>
                      Tus productos se guardan en este navegador. Cuando quieras, inicia sesión y migra todo.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleGuestContinue}
                  className="w-full py-3 rounded-2xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, var(--oneui-primary), var(--oneui-primary-variant))', color: 'white' }}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Continuar como invitado
                  </span>
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t" style={{ borderColor: 'var(--oneui-border)' }} />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-3" style={{ background: 'var(--oneui-surface)', color: 'var(--oneui-text-secondary)' }}>
                      ¿Ya tienes cuenta?
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => switchTab('login')}
                  className="w-full py-3 rounded-2xl text-sm font-medium transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10"
                  style={{ border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
                >
                  Iniciar sesión
                </button>
              </div>
            ) : (
              <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
                      Correo electrónico
                    </label>
                    <div
                      className="relative group"
                      style={{
                        border: `2px solid ${focusedField === 'email' ? 'var(--oneui-primary)' : 'transparent'}`,
                        borderRadius: '16px',
                        background: 'var(--oneui-surface-variant)',
                        transition: 'border-color 0.2s ease',
                      }}
                    >
                      <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: focusedField === 'email' ? 'var(--oneui-primary)' : 'var(--oneui-text-secondary)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-colors duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        ref={emailRef}
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3 bg-transparent rounded-2xl text-sm outline-none"
                        style={{ color: 'var(--oneui-text-primary)' }}
                        placeholder="tu@email.com"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium" style={{ color: 'var(--oneui-text-primary)' }}>
                      Contraseña
                    </label>
                    <div
                      className="relative group"
                      style={{
                        border: `2px solid ${focusedField === 'password' ? 'var(--oneui-primary)' : 'transparent'}`,
                        borderRadius: '16px',
                        background: 'var(--oneui-surface-variant)',
                        transition: 'border-color 0.2s ease',
                      }}
                    >
                      <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: focusedField === 'password' ? 'var(--oneui-primary)' : 'var(--oneui-text-secondary)' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-colors duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-12 py-3 bg-transparent rounded-2xl text-sm outline-none"
                        style={{ color: 'var(--oneui-text-primary)' }}
                        placeholder="••••••••"
                        autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        style={{ color: 'var(--oneui-text-secondary)' }}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {tab === 'login' && (
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" className="sr-only" />
                        <div className="w-4 h-4 rounded border-2 transition-all duration-200 group-hover:border-[var(--oneui-primary)]" style={{ borderColor: 'var(--oneui-border)' }}>
                          <svg className="w-full h-full opacity-0 group-has-[:checked]:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="var(--oneui-primary)" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-xs" style={{ color: 'var(--oneui-text-secondary)' }}>Recordarme</span>
                      </label>
                      <button type="button" className="text-xs font-medium hover:opacity-80 transition-opacity" style={{ color: 'var(--oneui-primary)' }}>
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-2xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 relative overflow-hidden group"
                    style={{ background: 'linear-gradient(135deg, var(--oneui-primary), var(--oneui-primary-variant))', color: 'white' }}
                  >
                    <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {loading ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          {tab === 'login' ? 'Iniciando sesión...' : 'Creando cuenta...'}
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                          </svg>
                          {tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                        </>
                      )}
                    </span>
                  </button>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t" style={{ borderColor: 'var(--oneui-border)' }} />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-4" style={{ background: 'var(--oneui-surface)', color: 'var(--oneui-text-secondary)' }}>
                      o continúa con
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-3 transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:hover:scale-100 group"
                  style={{ border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span className="group-hover:translate-x-0.5 transition-transform duration-200">Google</span>
                </button>

                {guestProducts.length > 0 && (
                  <div
                    className="mt-5 p-4 rounded-2xl flex items-center justify-between gap-3 animate-slide-up"
                    style={{ background: 'var(--oneui-surface-variant)' }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">📦</span>
                      <p className="text-xs m-0" style={{ color: 'var(--oneui-text-secondary)' }}>
                        {guestProducts.length} producto{guestProducts.length !== 1 ? 's' : ''} en modo invitado
                      </p>
                    </div>
                    <button
                      onClick={handleMigrate}
                      className="text-xs whitespace-nowrap px-3.5 py-2 rounded-xl font-medium transition-all hover:scale-105 active:scale-95"
                      style={{ background: 'var(--oneui-primary)', color: 'white' }}
                    >
                      Migrar
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--oneui-primary)]/20 to-transparent" />
        </div>
      </div>
    </div>
  );
}
