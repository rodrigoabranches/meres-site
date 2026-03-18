import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) throw new Error('Não autorizado')

    // Buscar lista de clientes para este parceiro
    const { data: partner } = await supabaseClient
      .from('parceiros_meres')
      .select('partner_id')
      .eq('user_id', user.id)
      .single()

    if (!partner) throw new Error('Parceiro não vinculado')

    const { data: clients, error: clientsError } = await supabaseClient
      .from('indicados_meres')
      .select('valor_plano, comissao_paga, ativo')
      .eq('contador_id', partner.partner_id)

    if (clientsError) throw clientsError

    const metrics = {
      total_referrals: clients.length,
      active_referrals: clients.filter(c => c.ativo).length,
      pending_commissions: clients.filter(c => !c.comissao_paga).reduce((sum, c) => sum + (Number(c.valor_plano) || 0), 0),
      paid_commissions: clients.filter(c => c.comissao_paga).reduce((sum, c) => sum + (Number(c.valor_plano) || 0), 0),
    }

    return new Response(JSON.stringify(metrics), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
