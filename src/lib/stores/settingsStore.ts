import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIProvider } from '../../types';
import { supabase } from '../supabase';

interface SettingsState {
  aiProvider: AIProvider;
  aiModel: string;
  aiApiKey: string;
  aiOllamaUrl: string;
  theme: 'system' | 'light' | 'dark';
  accentColor: string;
  language: 'es' | 'en';
  setAIProvider: (provider: AIProvider) => void;
  setAIModel: (model: string) => void;
  setAIApiKey: (key: string) => void;
  setAIOllamaUrl: (url: string) => void;
  setTheme: (theme: 'system' | 'light' | 'dark') => void;
  setAccentColor: (color: string) => void;
  setLanguage: (lang: 'es' | 'en') => void;
  loadFromSupabase: (userId: string) => Promise<void>;
  saveToSupabase: (userId: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      aiProvider: 'gemini',
      aiModel: '',
      aiApiKey: '',
      aiOllamaUrl: 'http://localhost:11434',
      theme: 'system',
      accentColor: '#1e88e5',
      language: 'es',

      setAIProvider: (provider) => set({ aiProvider: provider }),
      setAIModel: (model) => set({ aiModel: model }),
      setAIApiKey: (key) => set({ aiApiKey: key }),
      setAIOllamaUrl: (url) => set({ aiOllamaUrl: url }),
      setTheme: (theme) => set({ theme }),
      setAccentColor: (color) => set({ accentColor: color }),
      setLanguage: (lang) => set({ language: lang }),

      loadFromSupabase: async (userId) => {
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', userId)
          .single();
        if (error) return;
        if (data) {
          set({
            aiProvider: data.ai_provider,
            aiModel: data.ai_model,
            aiApiKey: data.ai_api_key,
            aiOllamaUrl: data.ai_ollama_url,
            theme: data.theme,
            accentColor: data.accent_color,
            language: data.language,
          });
        }
      },

      saveToSupabase: async (userId) => {
        const state = get();
        await supabase.from('user_settings').upsert({
          user_id: userId,
          ai_provider: state.aiProvider,
          ai_model: state.aiModel,
          ai_api_key: state.aiApiKey,
          ai_ollama_url: state.aiOllamaUrl,
          theme: state.theme,
          accent_color: state.accentColor,
          language: state.language,
          updated_at: new Date().toISOString(),
        });
      },
    }),
    { name: 'carrito-settings' }
  )
);
