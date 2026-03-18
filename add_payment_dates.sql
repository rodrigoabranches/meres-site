-- Adicionar campos de data de confirmação de pagamento na tabela de indicações
ALTER TABLE public.referrals 
ADD COLUMN IF NOT EXISTS payment_1_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS payment_2_date TIMESTAMP WITH TIME ZONE;

COMMENT ON COLUMN public.referrals.payment_1_date IS 'Data de confirmação do pagamento da 1ª mensalidade';
COMMENT ON COLUMN public.referrals.payment_2_date IS 'Data de confirmação do pagamento da 2ª mensalidade';
