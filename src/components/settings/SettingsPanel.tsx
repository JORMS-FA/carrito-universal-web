import { useEffect, useState } from 'react';
import { useSettingsStore } from '../../lib/stores/settingsStore';
import { useUIStore } from '../../lib/uiStore';
import { useProductStore } from '../../lib/stores/productStore';
import { supabase } from '../../lib/supabase';
import { signOut } from '../../lib/auth';
import AITestButton from './AITestButton';
import type { AIProvider } from '../../types';

const ACCENT_COLORS = [
  { value: '#1e88e5', label: 'Azul' },
  { value: '#e53935', label: 'Rojo' },
  { value: '#43a047', label: 'Verde' },
  { value: '#fb8c00', label: 'Naranja' },
  { value: '#8e24aa', label: 'Púrpura' },
  { value: '#00acc1', label: 'Cian' },
];

function darken(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max((num >> 16) - amount, 0);
  const g = Math.max(((num >> 8) & 0xff) - amount, 0);
  const b = Math.max((num & 0xff) - amount, 0);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function applyAccent(color: string) {
  document.documentElement.style.setProperty('--oneui-primary', color);
  document.documentElement.style.setProperty('--oneui-primary-variant', darken(color, 30));
}

const PROVIDER_PLACEHOLDERS: Record<AIProvider, string> = {
  gemini: 'gemini-2.0-flash',
  openai: 'gpt-4o-mini',
  openrouter: 'google/gemini-2.0-flash-001',
  ollama: 'llama3.2',
};

export default function SettingsPanel() {
  const settings = useSettingsStore();
  const { user, setUser, setAuthModalOpen } = useUIStore();
  const { products, guestProducts } = useProductStore();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener?.subscription.unsubscribe();
  }, [setUser]);

  useEffect(() => {
    applyAccent(settings.accentColor);
  }, []);

  const handleThemeChange = (theme: 'system' | 'light' | 'dark') => {
    settings.setTheme(theme);
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    localStorage.setItem('theme', theme);
  };

  const handleAccentChange = (color: string) => {
    settings.setAccentColor(color);
    applyAccent(color);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    await settings.saveToSupabase(user.id);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
  };

  const handleDeleteAll = async () => {
    if (!user) {
      useProductStore.setState({ guestProducts: [] });
      setConfirmDelete(false);
      return;
    }
    await supabase.from('products').delete().eq('user_id', user.id);
    await useProductStore.getState().fetchProducts(user.id);
    setConfirmDelete(false);
  };

  const themeOptions: { value: 'system' | 'light' | 'dark'; label: string; icon: string }[] = [
    {
      value: 'system',
      label: 'Sistema',
      icon: `<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"/></svg>`,
    },
    {
      value: 'light',
      label: 'Claro',
      icon: `<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/></svg>`,
    },
    {
      value: 'dark',
      label: 'Oscuro',
      icon: `<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/></svg>`,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold" style={{ color: 'var(--oneui-text-primary)' }}>Configuración</h1>

      <section className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--oneui-text-primary)' }}>Perfil</h2>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0" style={{ background: 'var(--oneui-surface-variant)' }}>
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg font-bold" style={{ color: 'var(--oneui-text-secondary)' }}>
                    {(user.email || '?')[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                {user.user_metadata?.full_name && (
                  <p className="font-medium truncate" style={{ color: 'var(--oneui-text-primary)' }}>
                    {user.user_metadata.full_name}
                  </p>
                )}
                <p className="text-sm truncate" style={{ color: 'var(--oneui-text-secondary)' }}>{user.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ background: 'var(--oneui-primary)', color: 'white' }}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-lg" style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-secondary)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-medium" style={{ color: 'var(--oneui-text-primary)' }}>Invitado</p>
                <p className="text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>Inicia sesión para sincronizar tus datos</p>
              </div>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
                style={{ background: 'var(--oneui-primary)', color: 'white' }}
              >
                Iniciar sesión
              </button>
            </>
          )}
        </div>
        {!user && (
          <div className="mt-4 p-3 rounded-xl text-sm" style={{ background: '#fff3cd', color: '#856404', border: '1px solid #ffc107' }}>
            Sin cuenta, los datos se guardan solo en este dispositivo.
          </div>
        )}
      </section>

      <section className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--oneui-text-primary)' }}>Tema</h2>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleThemeChange(opt.value)}
              className="rounded-2xl p-4 flex flex-col items-center gap-2 transition-all"
              style={{
                background: settings.theme === opt.value ? 'var(--oneui-primary)' : 'var(--oneui-surface-variant)',
                color: settings.theme === opt.value ? 'white' : 'var(--oneui-text-primary)',
                border: settings.theme === opt.value ? '2px solid var(--oneui-primary)' : '2px solid transparent',
              }}
            >
              <span dangerouslySetInnerHTML={{ __html: opt.icon }} />
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          ))}
        </div>
        <div>
          <p className="text-sm font-medium mb-3" style={{ color: 'var(--oneui-text-primary)' }}>Color de acento</p>
          <div className="flex gap-3 flex-wrap">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => handleAccentChange(c.value)}
                className="w-10 h-10 rounded-full transition-all flex items-center justify-center"
                style={{
                  background: c.value,
                  boxShadow: settings.accentColor === c.value ? '0 0 0 3px var(--oneui-surface), 0 0 0 5px currentColor' : 'none',
                  color: c.value,
                }}
                title={c.label}
              >
                {settings.accentColor === c.value && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="white">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 p-4 rounded-xl" style={{ background: 'var(--oneui-surface-variant)' }}>
          <button
            className="px-6 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--oneui-primary)', color: 'white' }}
          >
            Vista previa del botón
          </button>
        </div>
      </section>

      <section className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--oneui-text-primary)' }}>Inteligencia Artificial</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>Proveedor</label>
            <select
              value={settings.aiProvider}
              onChange={(e) => {
                const provider = e.target.value as AIProvider;
                settings.setAIProvider(provider);
                settings.setAIModel('');
              }}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
            >
              <option value="gemini">Gemini</option>
              <option value="openai">OpenAI</option>
              <option value="openrouter">OpenRouter</option>
              <option value="ollama">Ollama</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>Modelo</label>
            <input
              type="text"
              value={settings.aiModel}
              onChange={(e) => settings.setAIModel(e.target.value)}
              placeholder={PROVIDER_PLACEHOLDERS[settings.aiProvider]}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.aiApiKey}
                onChange={(e) => settings.setAIApiKey(e.target.value)}
                placeholder="Ingresa tu API key"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none pr-10"
                style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--oneui-text-secondary)' }}
              >
                {showApiKey ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          {settings.aiProvider === 'ollama' && (
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--oneui-text-primary)' }}>URL de Ollama</label>
              <input
                type="text"
                value={settings.aiOllamaUrl}
                onChange={(e) => settings.setAIOllamaUrl(e.target.value)}
                placeholder="http://localhost:11434"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'var(--oneui-surface-variant)', color: 'var(--oneui-text-primary)', border: '1px solid var(--oneui-border)' }}
              />
            </div>
          )}
          <div className="flex items-center gap-3 pt-2">
            <AITestButton />
            {user && (
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
                style={{ border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
              >
                {saving ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : saved ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : null}
                {saving ? 'Guardando...' : saved ? 'Guardado' : 'Guardar'}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)', boxShadow: 'var(--oneui-shadow)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--oneui-text-primary)' }}>Idioma</h2>
        <div className="flex rounded-xl p-1" style={{ background: 'var(--oneui-surface-variant)' }}>
          <button
            onClick={() => settings.setLanguage('es')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${settings.language === 'es' ? 'shadow-sm' : ''}`}
            style={{
              background: settings.language === 'es' ? 'var(--oneui-surface)' : 'transparent',
              color: 'var(--oneui-text-primary)',
            }}
          >
            Español
          </button>
          <button
            onClick={() => settings.setLanguage('en')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${settings.language === 'en' ? 'shadow-sm' : ''}`}
            style={{
              background: settings.language === 'en' ? 'var(--oneui-surface)' : 'transparent',
              color: 'var(--oneui-text-primary)',
            }}
          >
            English
          </button>
        </div>
      </section>

      <section className="rounded-2xl p-6" style={{ background: 'var(--oneui-surface)', border: '2px solid #e53935', boxShadow: 'var(--oneui-shadow)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: '#e53935' }}>Zona de Peligro</h2>
        <div className="space-y-3">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90"
            style={{ border: '1px solid #e53935', color: '#e53935' }}
          >
            Cerrar sesión
          </button>
          {confirmDelete ? (
            <div className="p-4 rounded-xl" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
              <p className="text-sm font-medium mb-3" style={{ color: '#991b1b' }}>
                {user
                  ? '¿Estás seguro? Se eliminarán todos tus productos sincronizados.'
                  : '¿Estás seguro? Se eliminarán todos tus productos locales.'}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAll}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                  style={{ background: '#e53935' }}
                >
                  Sí, eliminar todo
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{ border: '1px solid var(--oneui-border)', color: 'var(--oneui-text-primary)' }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
              style={{ background: '#e53935' }}
            >
              Eliminar todos los productos
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
