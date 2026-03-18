import { useState, useMemo, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import useSWR from 'swr';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CheckCircle2, Clock, DollarSign, AlertCircle, ShieldCheck, X, FileDown } from 'lucide-react';

const getStatusStyle = (status) => {
  switch (status) {
    case 'Pago': return { color: '#059669', backgroundColor: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.3)' };
    case 'Pendente': return { color: '#d97706', backgroundColor: 'rgba(245, 158, 11, 0.15)', borderColor: 'rgba(245, 158, 11, 0.3)' };
    case 'Cancelado': return { color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)' };
    default: return { color: '#6b7280', backgroundColor: 'rgba(107, 114, 128, 0.15)', borderColor: 'rgba(107, 114, 128, 0.3)' };
  }
};

const parseCurrency = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

const fetchCommissionsData = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) throw new Error("Usuário não autenticado");

  const { data, error: sbError } = await supabase
    .from('indicados_meres')
    .select('*')
    .order('created_at', { ascending: false });

  if (sbError) throw sbError;

  return (data || []).map(item => ({
    id: item.id,
    client_name: item.cliente_nome,
    commission_value: 100, // Comissão fixa de R$ 100,00 por cliente indicado
    status: item.comissao_paga ? 'Pago' : 'Pendente',
    date: item.created_at,
    plan_name: item.tipo_plano || 'Personalizado',
    referrals: {
      contract_signed: item.contrato_assinado,
      payment_1_paid: item.contrato_assinado && item.ativo,
      payment_2_paid: item.segunda_mensalidade_paga
    }
  }));
};

export default function CommissionsReport() {
  const { data: commissionsData, isLoading: loading, error: swrError } = useSWR('commissionsData', fetchCommissionsData, { revalidateOnFocus: false });
  const commissions = commissionsData || [];
  const error = swrError ? `Falha ao carregar comissões: ${swrError.message || 'Erro desconhecido'}` : null;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCommission, setSelectedCommission] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const totalAcumulado = commissions.reduce((acc, curr) => acc + Number(curr.commission_value), 0);
    const totalPago = commissions
      .filter(item => item.status === 'Pago')
      .reduce((acc, curr) => acc + Number(curr.commission_value), 0);
    
    // Eligible means: Contract Signed + Payment 1 + Payment 2
    const totalElegivel = commissions
      .filter(item => 
        item.status === 'Pendente' && 
        item.referrals?.contract_signed && 
        item.referrals?.payment_1_paid && 
        item.referrals?.payment_2_paid
      )
      .reduce((acc, curr) => acc + Number(curr.commission_value), 0);

    const emProcessamento = commissions
      .filter(item => 
        item.status === 'Pendente' && 
        (!item.referrals?.contract_signed || !item.referrals?.payment_1_paid || !item.referrals?.payment_2_paid)
      )
      .reduce((acc, curr) => acc + Number(curr.commission_value), 0);
    
    const totalIndicacoes = commissions.length;

    return {
      totalAcumulado,
      totalPago,
      totalElegivel,
      emProcessamento,
      totalIndicacoes
    };
  }, [commissions]);

  const filteredData = useMemo(() => {
    return commissions.filter(item => {
      const matchesSearch = item.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           item.plan_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status.toLowerCase() === statusFilter;
      
      const itemDate = item.date.split('T')[0];
      const matchesDate = (!startDate || itemDate >= startDate) && 
                         (!endDate || itemDate <= endDate);
                         
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [commissions, searchTerm, statusFilter]);

  const exportCSV = () => {
    const headers = ['ID', 'Nome', 'Data', 'Valor da Venda', 'Taxa', 'Valor Ganho', 'Status'];
    const rows = filteredData.map(item => [
      item.id,
      item.client_name,
      item.plan_name,
      item.date,
      `R$ ${Number(item.commission_value).toFixed(2)}`,
      `R$ ${Number(item.commission_value).toFixed(2)}`,
      item.status
    ]);
    const csvContent = [headers, ...rows]
      .map(row => row.map(v => `"${v}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comissoes_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    
    // Add a title
    doc.setFontSize(18);
    doc.text('Relatorio de Comissoes - Meres', 14, 22);
    
    // Add generation date
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 30);
    
    // Prepare table data
    const headers = [['ID', 'Nome', 'Data', 'Plano', 'Valor Ganho', 'Status']];
    const dataRows = filteredData.map(item => [
      item.id.slice(0, 8) + '...',
      item.client_name,
      new Date(item.date).toLocaleDateString('pt-BR'),
      item.plan_name,
      `R$ ${Number(item.commission_value).toFixed(2)}`,
      item.status
    ]);
    
    autoTable(doc, {
      startY: 40,
      head: headers,
      body: dataRows,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] }, // blue-600
      styles: { fontSize: 10 }
    });
    
    doc.save(`comissoes_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Carregando comissões...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto w-full p-8 text-center bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
        <p className="text-red-700 dark:text-red-400 font-bold mb-2">Ops! Ocorreu um erro.</p>
        <p className="text-red-600/80 dark:text-red-400/70 text-sm mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Page Heading (Dashboard layout handles the top header, but we keep the title area from screen 4) */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Acompanhe seus rendimentos recorrentes sobre os endereços fiscais ativos.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="inline-flex items-center px-4 py-2 border border-blue-200 dark:border-slate-700 rounded-lg shadow-sm text-sm font-semibold text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <FileDown className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-400" />
            CSV
          </button>
          <button
            onClick={exportPDF}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <FileDown className="mr-2 h-4 w-4" />
            PDF
          </button>
        </div>
      </div>

      {/* SummaryStats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-purpose="totals-summary">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Acumulado</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">R$ {stats.totalAcumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="mt-1 text-xs text-blue-600 dark:text-blue-400 font-semibold flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"></path></svg>
            Histórico completo
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Disponível</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">R$ {stats.totalElegivel.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="mt-1 text-xs text-slate-400">Pronto para transferência</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pendente</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">R$ {stats.emProcessamento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="mt-1 text-xs text-slate-400">Aguardando condições</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total de Indicações</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.totalIndicacoes}</p>
          <p className="mt-1 text-xs text-slate-400">Indicações realizadas</p>
        </div>
      </div>

      {/* FiltersSection */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-t-xl border border-blue-100 dark:border-slate-700 border-b-0 transition-colors" data-purpose="report-filters">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="relative min-w-[300px]">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              </span>
              <input 
                className="block w-full pl-10 pr-3 py-2 border border-blue-100 dark:border-slate-700 rounded-lg leading-5 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 sm:text-sm transition-all" 
                placeholder="Pesquisar indicação..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Date Range */}
            <div className="flex items-center gap-2">
              <input 
                className="block py-2 px-3 border border-blue-100 dark:border-slate-700 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 transition-all outline-none" 
                type="date" 
                max={endDate || today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <span className="text-slate-400 font-medium">até</span>
              <input 
                className="block py-2 px-3 border border-blue-100 dark:border-slate-700 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 transition-all outline-none" 
                type="date" 
                min={startDate}
                max={today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            {/* Status Filter */}
            <select 
              className="block py-2 pl-3 pr-10 border border-blue-100 dark:border-slate-700 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 transition-all outline-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos os Status</option>
              <option value="pago">Pago</option>
              <option value="pendente">Pendente</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <div>
            <button 
              className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 underline-offset-4 hover:underline transition-all"
              onClick={() => { 
                setSearchTerm(''); 
                setStatusFilter('all'); 
                setStartDate(''); 
                setEndDate(''); 
              }}
            >
              Limpar todos os filtros
            </button>
          </div>
        </div>
      </div>

      {/* CommissionsTable */}
      <div className="bg-white dark:bg-slate-800 border border-blue-100 dark:border-slate-700 rounded-b-xl shadow-sm overflow-hidden transition-colors" data-purpose="report-table-container">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-blue-50 dark:divide-slate-700">
            <thead className="bg-slate-50/80 dark:bg-slate-900/50 sticky-header">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Data</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Cliente / Plano</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Elegibilidade</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Comissão</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Status Final</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-blue-900 dark:text-blue-400 uppercase tracking-wider" scope="col">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-100 dark:divide-slate-700">
              {filteredData.length > 0 ? filteredData.map((item, idx) => {
                const isEligible = item.referrals?.contract_signed && item.referrals?.payment_1_paid && item.referrals?.payment_2_paid;
                
                return (
                <tr key={idx} className="hover:bg-blue-50/30 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">{new Date(item.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.client_name}</div>
                    <div className="text-xs text-slate-400">{item.plan_name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                       <div className="flex -space-x-1">
                          <CheckCircle2 className={`w-4 h-4 ${item.referrals?.contract_signed ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} title="Contrato Assinado" />
                          <DollarSign className={`w-4 h-4 ${item.referrals?.payment_1_paid ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} title="1ª Mensalidade" />
                          <DollarSign className={`w-4 h-4 ${item.referrals?.payment_2_paid ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} title="2ª Mensalidade" />
                       </div>
                       <span className={`text-[10px] font-bold uppercase ${isEligible ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {isEligible ? 'Elegível' : 'Pendente'}
                       </span>
                    </div>
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${item.status === 'Cancelado' ? 'text-slate-400 dark:text-slate-600 line-through' : 'text-blue-700 dark:text-blue-400'}`}>
                    R$ {Number(item.commission_value).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold border"
                      style={getStatusStyle(item.status)}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => setSelectedCommission(item)}
                      className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-semibold cursor-pointer"
                    >
                      Detalhes
                    </button>
                  </td>
                </tr>
              )}) : (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-sm text-slate-500">
                    Nenhuma comissão encontrada correspondente aos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination mock */}
        <div className="bg-slate-50 dark:bg-slate-900/50 px-6 py-4 border-t border-blue-50 dark:border-slate-700 flex items-center justify-between transition-colors" data-purpose="table-pagination">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Mostrando <span className="font-bold text-blue-900 dark:text-blue-300">1</span> a <span className="font-bold text-blue-900 dark:text-blue-300">{filteredData.length}</span> de <span className="font-bold text-blue-900 dark:text-blue-300">{filteredData.length}</span> resultados
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 rounded-lg text-sm font-semibold cursor-not-allowed" disabled>Anterior</button>
            <button className="px-4 py-1.5 border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg text-sm font-semibold transition-colors shadow-sm">Próximo</button>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {selectedCommission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setSelectedCommission(null)}>
          <div 
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic">Detalhes da Comissão</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ID da Transação: {selectedCommission.id}</p>
              </div>
              <button 
                onClick={() => setSelectedCommission(null)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Cliente</p>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{selectedCommission.client_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Plano Escolhido</p>
                  <p className="text-base font-semibold text-blue-600 dark:text-blue-400">{selectedCommission.plan_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Data da Venda</p>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{new Date(selectedCommission.date).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Valor do Contrato</p>
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">R$ {Number(selectedCommission.commission_value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>

              <div className="p-5 bg-blue-50/30 dark:bg-blue-900/10 rounded-xl border border-blue-100/50 dark:border-blue-800/20 flex justify-between items-center transition-all">
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Sua Comissão</p>
                  <p className="text-2xl font-black text-blue-700 dark:text-blue-300">R$ {Number(selectedCommission.commission_value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status Final</p>
                  <span 
                    className="px-3 py-1 rounded-full text-xs font-bold border"
                    style={getStatusStyle(selectedCommission.status)}
                  >
                    {selectedCommission.status}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Etapas de Elegibilidade</p>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { label: 'Contrato Digital Assinado', done: selectedCommission.referrals?.contract_signed },
                    { label: 'Pagamento 1ª Mensalidade', done: selectedCommission.referrals?.payment_1_paid },
                    { label: 'Pagamento 2ª Mensalidade', done: selectedCommission.referrals?.payment_2_paid }
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700/50">
                      <div className={`p-1 rounded-full ${step.done ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                        {step.done ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      </div>
                      <span className={`text-sm font-medium ${step.done ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedCommission(null)}
                className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
              >
                Fechar Detalhes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
