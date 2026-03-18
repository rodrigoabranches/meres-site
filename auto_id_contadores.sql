-- Define a coluna 'id' para gerar um UUID aleatório automaticamente toda vez que uma nova linha for adicionada
ALTER TABLE public.contadores_parceiros 
ALTER COLUMN id SET DEFAULT gen_random_uuid();
