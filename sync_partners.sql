-- Script to sync missing partner profiles for existing users
-- This ensures every user has a partner_id required for referrals

INSERT INTO public.parceiros_meres (
    user_id,
    nome,
    email,
    cpf,
    nome_escritorio,
    seguimento,
    partner_id,
    contrato_assinado,
    updated_at
)
SELECT 
    id,
    full_name,
    email,
    '', -- CPF (cannot reliably get from profile if not there)
    '', -- Company
    '', -- Activity branch
    'M-REF-' || UPPER(SUBSTRING(id::text, 1, 5)),
    false,
    now()
FROM public.profiles
WHERE id NOT IN (SELECT user_id FROM public.parceiros_meres);
