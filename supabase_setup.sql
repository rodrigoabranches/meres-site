-- Script para criar a tabela de comissões no Supabase
-- Copie e cole este código no SQL Editor do seu projeto Supabase

CREATE TABLE IF NOT EXISTS public.commissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    date DATE NOT NULL,
    client_name TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    total_value DECIMAL(12,2) NOT NULL,
    commission_value DECIMAL(12,2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Pago', 'Pendente', 'Cancelado')),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Ativar Row Level Security (RLS)
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver apenas suas próprias comissões
CREATE POLICY "Users can view their own commissions" 
ON public.commissions 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Política: Usuários podem inserir suas próprias comissões (opcional, dependendo do fluxo)
CREATE POLICY "Users can insert their own commissions" 
ON public.commissions 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Comentário para organização
COMMENT ON TABLE public.commissions IS 'Tabela que armazena o histórico de comissões dos parceiros Mères.';
