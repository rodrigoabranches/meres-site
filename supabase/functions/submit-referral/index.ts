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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // 1. Verificar autenticação e pegar o usuário
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) throw new Error('Não autorizado')

    // 2. Pegar o partner_id associado a este usuário
    const { data: partner, error: partnerError } = await supabaseClient
      .from('parceiros_meres')
      .select('partner_id')
      .eq('user_id', user.id)
      .single()

    if (partnerError || !partner) throw new Error('Parceiro não encontrado ou não vinculado')

    // 3. Processar corpo da requisição
    const body = await req.json()
    const { cliente_nome, email, cpf, tipo_plano } = body
    
    // Garantir que valor_plano seja nulo se for string vazia (evita erro de tipo numérico no Postgres)
    const valor_plano = body.valor_plano === "" || body.valor_plano === undefined ? null : body.valor_plano

    // 4. Inserir indicação com status protegido
    const { data, error: insertError } = await supabaseClient
      .from('indicados_meres')
      .insert({
        contador_id: partner.partner_id,
        cliente_nome,
        email,
        cpf,
        tipo_plano,
        valor_plano,
        ativo: false, // Inicia inativo até revisão admin
        contrato_assinado: false,
        comissao_paga: false,
        data_entrada: new Date().toISOString().split('T')[0]
      })
      .select()
      .single()

    if (insertError) throw insertError

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      details: error.details || error.hint || null
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
