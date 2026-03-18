-- Atualização do Banco de Dados para o Fluxo Mères
-- Este script adiciona campos necessários para rastrear contratos, pagamentos e o ID do parceiro.

-- 1. Criar ou atualizar a tabela de perfis para armazenar o ID do Parceiro e PIX
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    updated_at TIMESTAMP WITH TIME ZONE,
    partner_id TEXT UNIQUE, -- Ex: MERES-1234
    pix_key TEXT,
    full_name TEXT
);

-- Ativar RLS para perfis
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Atualizar a tabela de indicações (referrals)
-- Se a tabela já existir, adicionamos os novos campos
ALTER TABLE public.referrals 
ADD COLUMN IF NOT EXISTS customer_cpf_cnpj TEXT,
ADD COLUMN IF NOT EXISTS contract_signed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS payment_1_paid BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS payment_2_paid BOOLEAN DEFAULT false;

-- 3. Atualizar a tabela de comissões (commissions)
-- Adicionar vínculo opcional com a indicação para automação futura
ALTER TABLE public.commissions
ADD COLUMN IF NOT EXISTS referral_id UUID REFERENCES public.referrals(id);

-- Comentários para documentação
COMMENT ON COLUMN public.referrals.contract_signed IS 'Status da assinatura no Clicksign';
COMMENT ON COLUMN public.referrals.payment_1_paid IS 'Confirmação do pagamento da 1ª mensalidade';
COMMENT ON COLUMN public.referrals.payment_2_paid IS 'Confirmação do pagamento da 2ª mensalidade';
COMMENT ON COLUMN public.profiles.partner_id IS 'ID único gerado para o parceiro Mères';
