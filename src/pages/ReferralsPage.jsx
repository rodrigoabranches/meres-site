import { useState } from 'react';
import { Copy, UserPlus, Share2, X, TrendingUp, BarChart2, Award } from 'lucide-react';

const REFERRALS_DATA = [
  { id: '1', name: 'John Smith', email: 'john@example.com', date: '24 Out, 2023', status: 'Ativo' },
  { id: '2', name: 'Robert White', email: 'robert@whiteco.com', date: '22 Out, 2023', status: 'Pendente' },
  { id: '3', name: 'Maria K.', email: 'maria@tech.io', date: '21 Out, 2023', status: 'Ativo' },
  { id: '4', name: 'David Lee', email: 'david@lee.design', date: '19 Out, 2023', status: 'Expirado' },
];

const PERF_STATS = [
  { label: 'Taxa de Conversão', value: '3.4%', sub: 'Links clicados → cadastros', icon: <TrendingUp className="w-5 h-5" />, color: 'blue' },
  { label: 'Receita Gerada (Total)', value: 'R$ 48.900', sub: 'Via rede de parceiros', icon: <BarChart2 className="w-5 h-5" />, color: 'emerald' },
  { label: 'Comissão Acumulada', value: 'R$ 12.225', sub: '25% de participação', icon: <Award className="w-5 h-5" />, color: 'amber' },
];

export default function ReferralsPage() {
  const referralLink = 'https://partner.growthnetwork.com/ref/ajohnson88';
  const [copied, setCopied] = useState(false);
  const [showPerfModal, setShowPerfModal] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-8">
      {/* Overview Block */}
      <section className="bg-white p-8 rounded-xl border border-blue-100 shadow-sm flex flex-col md:flex-row gap-8 items-center justify-between">
        <div className="space-y-2 flex-1">
          <h2 className="text-xl font-bold text-slate-900">Seu Sistema de Indicações</h2>
          <p className="text-slate-500 text-sm max-w-lg">
            Compartilhe seu link exclusivo de indicação para convidar outras empresas. Você ganha 25% de participação nos lucros por 24 meses para cada parceria iniciada com sucesso.
          </p>
        </div>
        <div className="w-full md:w-auto bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Seu Link Exclusivo</span>
          <div className="flex bg-white border border-slate-200 rounded-md overflow-hidden">
            <div className="px-3 py-2 bg-slate-50 border-r border-slate-200 text-slate-500 flex items-center h-full">
              <Share2 className="w-4 h-4" />
            </div>
            <input
              readOnly
              value={referralLink}
              className="px-3 py-2 text-sm text-slate-700 w-full md:w-64 outline-none"
            />
            <button
              onClick={copyToClipboard}
              className={`px-4 py-2 font-semibold text-sm transition-colors border-l border-slate-200 flex items-center gap-2 ${copied ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
            >
              <Copy className="w-4 h-4" /> {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      </section>

      {/* Network Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <UserPlus className="w-6 h-6" />, bg: 'bg-blue-50 border-blue-100 text-blue-600', label: 'Total de Indicações (Cliques)', value: '1,240' },
          { icon: <UserPlus className="w-6 h-6" />, bg: 'bg-emerald-50 border-emerald-100 text-emerald-600', label: 'Parceiros Ativos', value: '42' },
          { icon: <UserPlus className="w-6 h-6" />, bg: 'bg-amber-50 border-amber-100 text-amber-600', label: 'Aprovações Pendentes', value: '8' },
        ].map((s) => (
          <div key={s.label} className="bg-white p-6 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className={`p-4 rounded-lg border ${s.bg}`}>{s.icon}</div>
            <div>
              <p className="text-sm font-medium text-slate-500">{s.label}</p>
              <h3 className="text-2xl font-bold text-slate-900">{s.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Referrals Table */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Sua Rede</h3>
          <button
            onClick={() => setShowPerfModal(true)}
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            Ver Detalhes de Desempenho
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Parceiro</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Endereço de E-mail</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Data de Adesão</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {REFERRALS_DATA.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">{item.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs font-semibold rounded-full ${
                      item.status === 'Ativo' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'Pendente' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Performance Modal */}
      {showPerfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowPerfModal(false)}>
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Detalhes de Desempenho</h3>
                <p className="text-sm text-slate-500 mt-0.5">Resumo da performance da sua rede de indicações</p>
              </div>
              <button onClick={() => setShowPerfModal(false)} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stat Cards */}
            <div className="p-6 space-y-4">
              {PERF_STATS.map((s) => (
                <div key={s.label} className={`flex items-center gap-4 p-4 rounded-xl border ${
                  s.color === 'blue' ? 'bg-blue-50 border-blue-100' :
                  s.color === 'emerald' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'
                }`}>
                  <div className={`p-3 rounded-lg ${
                    s.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                    s.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    {s.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-0.5">{s.value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Monthly Breakdown */}
            <div className="px-6 pb-6">
              <h4 className="text-sm font-bold text-slate-700 mb-3">Novos Parceiros por Mês</h4>
              <div className="space-y-2">
                {[
                  { month: 'Outubro 2023', count: 12, max: 20 },
                  { month: 'Setembro 2023', count: 18, max: 20 },
                  { month: 'Agosto 2023', count: 7, max: 20 },
                  { month: 'Julho 2023', count: 5, max: 20 },
                ].map((m) => (
                  <div key={m.month} className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 w-36 shrink-0">{m.month}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${(m.count / m.max) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 w-6 text-right">{m.count}</span>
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
    </div>
  );
}
