import { useState, useEffect, useMemo, useCallback } from 'react';
import { Share2, Clock, CheckCircle2, DollarSign, X, TrendingUp, Award, UserPlus, FileText, AlertCircle, Phone, HelpCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import useSWR from 'swr';
import { Link } from 'react-router-dom';



const maskCPF = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const maskCurrency = (value) => {
  let v = value.replace(/\D/g, '');
  if (!v) return '';
  v = (v / 100).toFixed(2) + '';
  v = v.replace('.', ',');
  v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  return `R$ ${v}`;
};

const fetchReferralsData = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Usuário não autenticado");

  const [ partnerResponse, referralsResponse ] = await Promise.all([
    supabase.from('contadores_parceiros').select('partner_id').eq('email', user.email).single(),
    supabase.from('indicados_meres').select('*').order('created_at', { ascending: false })
  ]);

  if (referralsResponse.error) throw referralsResponse.error;
  
  return {
    partnerId: partnerResponse.data?.partner_id || '',
    referrals: referralsResponse.data || []
  };
};

export default function ReferralsPage() {
  const { data: swrData, mutate, isLoading: loading, error: swrError } = useSWR('referralsData', fetchReferralsData, { revalidateOnFocus: false });
  
  const partnerId = swrData?.partnerId || '';
  const referrals = swrData?.referrals || [];
  const error = swrError ? 'Falha ao carregar indicações.' : null;

  const [referralLink, setReferralLink] = useState('https://meres.com.br/ref/parceiro');
  const [copied, setCopied] = useState(false);
  const [showPerfModal, setShowPerfModal] = useState(false);
  const [showReferModal, setShowReferModal] = useState(false);
  
  // New Referral Form State
  const [newReferral, setNewReferral] = useState({
    client_name: '',
    client_email: '',
    customer_cpf_cnpj: '',
    tipo_plano: 'Mensal',
    valor_plano: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: string }

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  }, []);

  useEffect(() => {
    if (partnerId) {
      setReferralLink(`https://meres.com.br/ref/${partnerId}`);
    }
  }, [partnerId]);

  const handleReferralSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // Send referral data to n8n webhook
      try {
        const webhookPayload = {
          evento: 'NOVA_INDICACAO',
          cliente_nome: newReferral.client_name,
          cliente_email: newReferral.client_email,
          cpf_cnpj: newReferral.customer_cpf_cnpj,
          tipo_plano: newReferral.tipo_plano,
          valor_plano: newReferral.valor_plano,
          parceiro_id: partnerId,
          parceiro_email: user.email,
          data_indicacao: new Date().toISOString(),
        };

        fetch('https://n8n.meres.app/webhook/61c8ec77-59cb-4b52-abec-b574a0c4c631', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(webhookPayload),
        }).catch(() => {});
      } catch (whErr) {
        console.warn('Webhook n8n não enviado:', whErr);
      }

      // Optimistically add to list since n8n handles the server insertion
      const optimisticReferral = {
        id: Math.random().toString(36).substring(7),
        cliente_nome: newReferral.client_name,
        email: newReferral.client_email,
        cpf: newReferral.customer_cpf_cnpj,
        tipo_plano: newReferral.tipo_plano,
        valor_plano: newReferral.valor_plano,
        status: 'Pendente',
        contrato_assinado: false,
        comissao_paga: false,
        segunda_mensalidade_paga: false,
        created_at: new Date().toISOString(),
        partner_id: partnerId
      };
      
      mutate((currentData) => {
        if (!currentData) return currentData;
        return {
          ...currentData,
          referrals: [optimisticReferral, ...currentData.referrals]
        };
      }, false);

      setNewReferral({ 
        client_name: '', 
        client_email: '', 
        customer_cpf_cnpj: '',
        tipo_plano: 'Escritório Virtual',
        valor_plano: ''
      });
      setShowReferModal(false);
      showToast('success', `${newReferral.client_name} foi indicado(a) com sucesso! 🎉`);
    } catch (error) {
      console.error('Erro ao indicar cliente:', error);
      let errorMsg = 'Erro ao indicar cliente.';
      if (error.context && error.context.json) {
        errorMsg += ` ${error.context.json.error || ''} ${error.context.json.details || ''}`;
      } else {
        errorMsg += ` ${error.message || 'Verifique sua conexão.'}`;
      }
      showToast('error', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const stats = useMemo(() => {
    // Derive status from actual DB columns
    const active = referrals.filter(r => r.contrato_assinado && r.ativo && r.segunda_mensalidade_paga).length;
    const pendingSub = referrals.filter(r => !r.contrato_assinado).length;
    const pendingSecondPayment = referrals.filter(r => r.contrato_assinado && r.ativo && !r.segunda_mensalidade_paga).length;

    const monthsNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const currentMonthIdx = new Date().getMonth();
    const history = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (currentMonthIdx - i + 12) % 12;
      const year = new Date().getFullYear() - (currentMonthIdx - i < 0 ? 1 : 0);
      history.push({
        month: `${monthsNames[idx]} ${year}`,
        count: 0,
        monthIdx: idx,
        year: year
      });
    }

    referrals.forEach(ref => {
      const refDate = new Date(ref.created_at);
      const refMonth = refDate.getMonth();
      const refYear = refDate.getFullYear();
      const monthData = history.find(m => m.monthIdx === refMonth && m.year === refYear);
      if (monthData) monthData.count++;
    });

    const maxCount = Math.max(...history.map(h => h.count), 5);
    
    return {
      active,
      pending: pendingSub,
      pendingSecondPayment,
      history,
      maxCount
    };
  }, [referrals]);
  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Carregando indicações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border backdrop-blur-md transition-all duration-500 animate-in slide-in-from-top-3 fade-in max-w-md ${
            toast.type === 'success'
              ? 'bg-emerald-50/95 dark:bg-emerald-900/80 border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50/95 dark:bg-red-900/80 border-red-200 dark:border-red-700 text-red-800 dark:text-red-200'
          }`}
          style={{ animation: 'slideInDown 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {toast.type === 'success' ? (
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-800/50 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          ) : (
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 dark:bg-red-800/50 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-bold">{toast.type === 'success' ? 'Indicação Registrada!' : 'Erro na Indicação'}</p>
            <p className="text-xs opacity-80 mt-0.5">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)} 
            className="flex-shrink-0 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {/* Overview Block */}
      <section className="bg-white dark:bg-slate-800 p-8 rounded-xl border border-blue-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-8 items-center justify-between transition-colors">
        <div className="space-y-4 flex-1">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Rede de Indicações Mères</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-lg mt-1">
              Indique empresas para Endereço Fiscal ou Inscrição Estadual. Acompanhe abaixo o status do contrato e pagamentos.
            </p>
          </div>
          <button 
            onClick={() => setShowReferModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-transform active:scale-95 shadow-lg shadow-blue-500/20"
          >
            <UserPlus className="w-5 h-5" />
            Indicar Novo Cliente
          </button>
        </div>
      </section>

      {/* Network Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <TrendingUp className="w-6 h-6" />, bg: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400', label: 'Indicações Ativas', value: stats.active },
          { icon: <Award className="w-6 h-6" />, bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800 text-amber-600 dark:text-amber-400', label: 'Assinaturas Pendentes', value: stats.pending },
          { icon: <Clock className="w-6 h-6" />, bg: 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800 text-purple-600 dark:text-purple-400', label: '2ª Mensalidades Pendentes', value: stats.pendingSecondPayment },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-4 shadow-sm">
            <div className={`p-4 rounded-lg border ${s.bg}`}>{s.icon}</div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{s.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Referrals Table */}
      <section className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Sua Rede de Indicações</h3>
          <button
            onClick={() => setShowPerfModal(true)}
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            Ver Detalhes do Desempenho
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contrato</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">1ª Mensalidade</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">2ª Mensalidade</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status Final</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-100 dark:divide-slate-700">
              {referrals.length > 0 ? referrals.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.cliente_nome}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {item.contrato_assinado ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                      )}
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {item.contrato_assinado ? 'Assinado' : 'Pendente'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {(item.contrato_assinado && item.ativo) ? (
                        <DollarSign className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                      )}
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {(item.contrato_assinado && item.ativo) ? 'Confirmado' : 'Pendente'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {item.segunda_mensalidade_paga ? (
                        <DollarSign className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Clock className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                      )}
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {item.segunda_mensalidade_paga ? 'Confirmado' : 'Pendente'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {(() => {
                      // Derive status from DB boolean columns
                      const isActive = item.contrato_assinado && item.ativo && item.segunda_mensalidade_paga;
                      const isCanceled = item.status === 'Cancelado';
                      const label = isActive ? 'Ativo' : isCanceled ? 'Cancelado' : 'Pendente';
                      const style = isActive
                        ? { color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.18)', borderColor: 'rgba(16, 185, 129, 0.4)' }
                        : isCanceled
                        ? { color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.18)', borderColor: 'rgba(239, 68, 68, 0.4)' }
                        : { color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.18)', borderColor: 'rgba(245, 158, 11, 0.4)' };
                      return (
                        <span
                          className="px-3 py-1 inline-flex text-xs font-bold rounded-full border"
                          style={style}
                        >
                          {label}
                        </span>
                      );
                    })()}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    Nenhuma indicação encontrada. Comece a indicar seus clientes!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Performance Modal */}
      {showPerfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowPerfModal(false)}>
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Desempenho Detalhado</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Métricas de conversão de endereços fiscais</p>
              </div>
              <button onClick={() => setShowPerfModal(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stat Cards */}
            <div className="p-6 space-y-4">
              {[
                { label: 'Indicações Totais', value: referrals.length, sub: 'Clientes que chegaram pelo seu link', icon: <UserPlus className="w-5 h-5" />, color: 'blue' },
                { label: 'Conversão em Ativos', value: stats.active, sub: 'Contratos assinados e confirmados', icon: <TrendingUp className="w-5 h-5" />, color: 'emerald' },
                { label: 'Pendente / Aguardando', value: stats.pending, sub: 'Aguardando aprovação ou pagamento', icon: <Award className="w-5 h-5" />, color: 'amber' },
              ].map((s) => (
                <div key={s.label} className={`flex items-center gap-4 p-4 rounded-xl border ${
                  s.color === 'blue' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800' :
                  s.color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800' : 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800'
                }`}>
                  <div className={`p-3 rounded-lg ${
                    s.color === 'blue' ? 'bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-400' :
                    s.color === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-800 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-800 text-amber-600 dark:text-amber-400'
                  }`}>
                    {s.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{s.label}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{s.value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Monthly Breakdown */}
            <div className="px-6 pb-6">
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Novas Assinaturas por Mês</h4>
              <div className="space-y-2">
                {stats.history.map((m) => (
                  <div key={m.month} className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400 w-36 shrink-0">{m.month}</span>
                    <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${(m.count / stats.maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 w-6 text-right">{m.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 pb-6 flex justify-end">
              <button
                onClick={() => setShowPerfModal(false)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Referral Form Modal */}
      {showReferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowReferModal(false)}>
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Indicar Novo Cliente</h3>
              <button onClick={() => setShowReferModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleReferralSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Nome Completo</label>
                <input
                  required
                  type="text"
                  placeholder="Ex: João Silva"
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newReferral.client_name}
                  onChange={(e) => setNewReferral({...newReferral, client_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">E-mail</label>
                <input
                  required
                  type="email"
                  placeholder="cliente@exemplo.com"
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newReferral.client_email}
                  onChange={(e) => setNewReferral({...newReferral, client_email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">CPF</label>
                <input
                  required
                  type="text"
                  placeholder="000.000.000-00"
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newReferral.customer_cpf_cnpj}
                  maxLength="14"
                  onChange={(e) => {
                    const val = e.target.value;
                    const masked = maskCPF(val);
                    setNewReferral({...newReferral, customer_cpf_cnpj: masked});
                  }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Valor do Plano <span className="text-slate-400 font-normal text-xs">(opcional)</span>
                </label>
                <input
                  type="text"
                  placeholder="R$ 0,00"
                  className="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newReferral.valor_plano}
                  onChange={(e) => {
                    setNewReferral({...newReferral, valor_plano: maskCurrency(e.target.value)});
                  }}
                />
              </div>

              <button
                disabled={submitting}
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
              >
                {submitting ? 'Enviando...' : 'Confirmar Indicação'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
