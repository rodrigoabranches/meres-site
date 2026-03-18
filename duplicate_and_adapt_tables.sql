-- 1. Criar tabela de Parceiros Mères (Isolada)
CREATE TABLE IF NOT EXISTS public.parceiros_meres AS 
SELECT * FROM public.contadores_parceiros WHERE 1=0;

-- Adicionar PK e Constraints
ALTER TABLE public.parceiros_meres ADD PRIMARY KEY (id);
ALTER TABLE public.parceiros_meres ADD CONSTRAINT parceiros_meres_cpf_key UNIQUE (cpf);
ALTER TABLE public.parceiros_meres ADD CONSTRAINT parceiros_meres_partner_id_key UNIQUE (partner_id);

-- Adicionar coluna de login (user_id)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE table_name='parceiros_meres' AND column_name='user_id') THEN
        ALTER TABLE public.parceiros_meres ADD COLUMN user_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- 2. Criar tabela de Indicados Mères (Isolada)
CREATE TABLE IF NOT EXISTS public.indicados_meres AS 
SELECT * FROM public.clientes_indicados WHERE 1=0;

-- Adicionar PK e FK
ALTER TABLE public.indicados_meres ADD PRIMARY KEY (id);
ALTER TABLE public.indicados_meres ADD CONSTRAINT indicados_meres_contador_id_fkey 
FOREIGN KEY (contador_id) REFERENCES public.parceiros_meres(partner_id);

-- 3. Habilitar RLS
ALTER TABLE public.parceiros_meres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indicados_meres ENABLE ROW LEVEL SECURITY;

-- 4. Políticas de Segurança (RLS)
CREATE POLICY "Parceiros Mères: Ver próprio perfil" 
ON public.parceiros_meres FOR SELECT TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "Parceiros Mères: Ver seus indicados" 
ON public.indicados_meres FOR SELECT TO authenticated 
USING (
    contador_id IN (
        SELECT partner_id FROM public.parceiros_meres WHERE user_id = auth.uid()
    )
);

-- Comentários
COMMENT ON TABLE public.parceiros_meres IS 'Tabela isolada para parceiros do projeto Mères App.';
COMMENT ON TABLE public.indicados_meres IS 'Tabela isolada para clientes indicados no projeto Mères App.';
