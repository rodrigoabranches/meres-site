-- Políticas de Segurança Estritas para o Dashboard de Parceiros
-- Garante que parceiros não possam manipular status ou pagamentos

-- 1. Tabela de Indicações (referrals)
-- Remover política de atualização antiga se existir
DROP POLICY IF EXISTS "Users can update their own referrals" ON public.referrals;

-- Permitir apenas INSERIR e VER. O UPDATE é bloqueado para parceiros.
-- Apenas a service_role (Admin/Sistema) poderá atualizar o status.
CREATE POLICY "Partners can only insert referrals" 
ON public.referrals FOR INSERT TO authenticated 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Partners can only view their own referrals" 
ON public.referrals FOR SELECT TO authenticated 
USING (auth.uid() = user_id);


-- 2. Tabela de Comissões (commissions)
-- Remover políticas permissivas se existirem
DROP POLICY IF EXISTS "Users can insert their own commissions" ON public.commissions;
DROP POLICY IF EXISTS "Users can update their own commissions" ON public.commissions;

-- Parceiros podem APENAS VER suas comissões. 
-- A criação de registros de comissão deve ser feita pelo sistema/admin.
CREATE POLICY "Partners can only view their own commissions" 
ON public.commissions FOR SELECT TO authenticated 
USING (auth.uid() = user_id);

-- Comentários de segurança
COMMENT ON TABLE public.referrals IS 'Segurança: Parceiros apenas inserem. Status e Pagamentos são protegidos.';
COMMENT ON TABLE public.commissions IS 'Segurança: Apenas leitura para parceiros. Geridas pelo Admin.';
