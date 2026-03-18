import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import useSWR from 'swr';
import { Activity, Users, FileCheck2, Percent, Clock, AlertCircle } from 'lucide-react';

const defaultStats = {
  mrr: 0,
  pendingCommissions: 0,
  activeAddresses: 0,
  recentReferrals: [],
  funnel: {
    total: 0,
    inProcess: 0,
    converted: 0,
    rate: 0
  },
  partnerId: ''
};

const fetchDashboardData = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Usuário não autenticado");

  const [
    { data: metrics, error: metricsError },
    { data: profile },
    { data: allReferrals, error: allError }
  ] = await Promise.all([
    supabase.functions.invoke('get-referral-metrics').catch(() => ({ data: {} })),
    supabase.from('contadores_parceiros').select('partner_id').eq('email', user.email).single(),
    supabase.from('indicados_meres').select('*').order('created_at', { ascending: false })
  ]);

  if (metricsError) console.error('Error fetching metrics', metricsError);
  if (allError) throw allError;

  const pId = profile?.partner_id || 'SEU_CODIGO';
  const total = allReferrals.length;
  const converted = allReferrals.filter(r => r.ativo || r.contrato_assinado).length;
  const inProcess = total - converted;
  const rate = total > 0 ? ((converted / total) * 100).toFixed(1) : 0;

  return {
    mrr: metrics?.paid_commissions || 0,
    pendingCommissions: metrics?.pending_commissions || 0,
    activeAddresses: metrics?.active_referrals || 0,
    recentReferrals: allReferrals.slice(0, 4) || [],
    funnel: {
      total,
      inProcess,
      converted,
      rate
    },
    partnerId: pId
  };
};

export default function DashboardOverview() {
  const { data: stats } = useSWR('dashboardOverviewData', fetchDashboardData, {
    revalidateOnFocus: false,
    fallbackData: defaultStats
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Bar */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-purpose="statistics-overview">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">Ganhos Totais</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">R$ {stats.mrr.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">Comissões Pendentes</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">R$ {stats.pendingCommissions.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">Indicações Totais</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.funnel.total}</h2>
            <span className="ml-2 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">Realizadas</span>
          </div>
        </div>
      </section>

      {/* Main Dashboard Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Area: Funnel & Share */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Conversion Funnel */}
          <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 lg:p-8 transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                <Activity size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Funil de Indicações</h3>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-400">Acompanhe a eficiência das suas recomendações</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-widest mb-1">Total</p>
                  <div className="flex items-center gap-3">
                    <Users className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                    <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{stats.funnel.total}</span>
                  </div>
               </div>
               <div className="p-5 bg-amber-50/50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/20">
                  <p className="text-xs font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest mb-1">Negociando</p>
                  <div className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-amber-500" />
                    <span className="text-2xl font-black text-amber-700 dark:text-amber-500">{stats.funnel.inProcess}</span>
                  </div>
               </div>
               <div className="p-5 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/20">
                  <p className="text-xs font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-widest mb-1">Convertidos</p>
                  <div className="flex items-center gap-3">
                    <FileCheck2 className="w-6 h-6 text-emerald-500" />
                    <span className="text-2xl font-black text-emerald-700 dark:text-emerald-500">{stats.funnel.converted}</span>
                  </div>
               </div>
               <div className="p-5 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/20 flex flex-col justify-center items-center text-center">
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Conversão</p>
                  <div className="flex items-center gap-1 justify-center relative w-full">
                    <span className="text-2xl font-black text-blue-700 dark:text-blue-400">{stats.funnel.rate}</span>
                    <Percent className="w-4 h-4 text-blue-500 relative -top-2" />
                  </div>
               </div>
            </div>
          </section>

          {/* Important Reminder Notice */}
          <section className="bg-blue-50/70 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-6 flex flex-col sm:flex-row gap-4 lg:gap-5 shadow-sm transition-colors">
             <div className="text-blue-600 dark:text-blue-500 flex-shrink-0 mt-0.5">
               <AlertCircle size={28} />
             </div>
             <div>
               <h3 className="font-bold text-blue-900 dark:text-blue-300 text-base mb-1.5">Lembrete de Comissão</h3>
               <p className="text-sm text-blue-800/80 dark:text-blue-200/70 leading-relaxed font-medium">
                 Para garantir o recebimento da sua comissão, é estritamente necessário que <strong>o cliente seja indicado pelo botão "Indicações" no menu</strong> <strong className="text-blue-900 dark:text-blue-200">ANTES</strong> de adquirir qualquer plano da Mères. Cadastros feitos diretamente no site sem a sua indicação prévia não geram vínculo de comissão!
               </p>
             </div>
          </section>
        </div>

        {/* Right Area: Recent Referrals List */}
        <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 lg:row-span-2 transition-colors flex flex-col h-full" data-purpose="recent-referrals-section">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Novos Indicados</h3>
            <Link className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors" to="/dashboard/referrals">Ver Lista</Link>
          </div>
          
          <div className="space-y-4 flex-grow">
            {stats.recentReferrals.length > 0 ? stats.recentReferrals.map((ref, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-50 dark:border-slate-700/50 hover:border-slate-200 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition cursor-default">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300`}>
                    {ref.cliente_nome ? ref.cliente_nome.slice(0, 2).toUpperCase() : '--'}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{ref.cliente_nome || 'Cliente não identificado'}</p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{new Date(ref.created_at).toLocaleDateString('pt-BR')} • {ref.valor_plano || 'Em análise'}</p>
                  </div>
                </div>
                <div className="ml-2">
                  <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full whitespace-nowrap ${
                    ref.ativo ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                    !ref.contrato_assinado ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {ref.ativo ? 'Ativo' : (!ref.contrato_assinado ? 'Aguardando' : 'Contrato Assinado')}
                  </span>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                <Users size={48} className="mb-4 text-slate-200 dark:text-slate-700" />
                <p className="text-sm text-center font-medium">Nenhum cliente indicado até o momento.</p>
                <Link to="/dashboard/referrals" className="mt-4 px-6 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-bold rounded-lg hover:bg-blue-100 transition-colors">Indicar Agora</Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
