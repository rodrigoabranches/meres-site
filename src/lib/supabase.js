import { createClient } from '@supabase/supabase-js';

// Retorna uma URL de placeholder válida caso o usuário ainda não tenha configurado no .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholderyourproject.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sua_chave_anon';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
