-- Drop the trigger that sends the webhook to n8n on new partner creation
DROP TRIGGER IF EXISTS on_parceiro_created_notify_n8n ON public.parceiros_meres;

-- Drop the function
DROP FUNCTION IF EXISTS public.notify_n8n_new_partner();
