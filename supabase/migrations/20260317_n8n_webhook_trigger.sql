-- Enable pg_net for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create the trigger function for the webhook
CREATE OR REPLACE FUNCTION public.notify_n8n_new_partner()
RETURNS TRIGGER AS $$
BEGIN
  -- We use net.http_post to send asynchronously the payload to the n8n webhook
  -- Because this is an AFTER INSERT trigger, it only fires when a NEW partner is registered (is inserted).
  PERFORM net.http_post(
      url:='https://n8n.meres.app/webhook/6518b599-de85-4f53-99c0-867ff83550e2',
      body:=jsonb_build_object(
          'id', NEW.id,
          'partner_id', NEW.partner_id,
          'user_id', NEW.user_id,
          'nome', NEW.nome,
          'email', NEW.email,
          'cpf_cnpj', NEW.cpf_cnpj,
          'telefone', NEW.telefone,
          'profissao', NEW.profissao,
          'ramo_atividade', NEW.ramo_atividade,
          'avatar_url', NEW.avatar_url,
          'created_at', NEW.created_at,
          'event_type', 'NEW_PARTNER_REGISTRATION'
      )
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists to allow safe re-running
DROP TRIGGER IF EXISTS on_parceiro_created_notify_n8n ON public.parceiros_meres;

-- Create the trigger on parceiros_meres table
CREATE TRIGGER on_parceiro_created_notify_n8n
AFTER INSERT ON public.parceiros_meres
FOR EACH ROW EXECUTE FUNCTION public.notify_n8n_new_partner();
