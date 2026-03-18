import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('ERRO: Variáveis do Supabase não carregadas! Verifique o arquivo .env.local');
} else {
  console.log('Supabase configurado com URL:', supabaseUrl.substring(0, 10) + '...');
}

// Custom storage handler to support "Remember Me"
const customStorage = {
  getItem: (key) => {
    const isRemembered = localStorage.getItem('meres_remember_me') === 'true';
    return isRemembered ? localStorage.getItem(key) : sessionStorage.getItem(key);
  },
  setItem: (key, value) => {
    const isRemembered = localStorage.getItem('meres_remember_me') === 'true';
    if (isRemembered) {
      localStorage.setItem(key, value);
    } else {
      sessionStorage.setItem(key, value);
    }
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      storage: customStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
