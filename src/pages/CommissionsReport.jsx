import { useState, useMemo } from 'react';

const MOCK_COMMISSIONS = [
  { id: '#99281', name: 'Alpha Dynamics Corp', date: '2023-10-24', amount: 2450.00, rate: '15%', earned: 367.50, status: 'Pago' },
  { id: '#99254', name: 'Johnathan Miller', date: '2023-10-22', amount: 890.00, rate: '10%', earned: 89.00, status: 'Pendente' },
  { id: '#99210', name: 'Sarah Westly', date: '2023-10-21', amount: 1200.00, rate: '15%', earned: 180.00, status: 'Cancelado' },
  { id: '#99195', name: 'Quantum Leap Solutions', date: '2023-10-19', amount: 5000.00, rate: '20%', earned: 1000.00, status: 'Pago' },
  { id: '#99180', name: 'TechNova Labs', date: '2023-10-18', amount: 3100.00, rate: '12%', earned: 372.00, status: 'Pendente' },
  { id: '#99150', name: 'Acme Corp', date: '2023-10-15', amount: 4500.00, rate: '15%', earned: 675.00, status: 'Pago' },
];

export default function CommissionsReport() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredData = useMemo(() => {
    return MOCK_COMMISSIONS.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status.toLowerCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter]);

  const exportCSV = () => {
    const headers = ['ID', 'Nome', 'Data', 'Valor da Venda', 'Taxa', 'Valor Ganho', 'Status'];
    const rows = filteredData.map(item => [
      item.id,
      item.name,
      item.date,
      `$${item.amount.toFixed(2)}`,
      item.rate,
      `$${item.earned.toFixed(2)}`,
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

  const getStatusClasses = (status) => {
    switch (status) {
      case 'Pago': return 'bg-blue-100 text-blue-800 border-transparent';
      case 'Pendente': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Cancelado': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Page Heading (Dashboard layout handles the top header, but we keep the title area from screen 4) */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Relatório de Comissões</h2>
          <p className="text-sm text-slate-500">Visualize e acompanhe suas comissões recebidas em todas as indicações.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="inline-flex items-center px-4 py-2 border border-blue-200 rounded-lg shadow-sm text-sm font-semibold text-blue-700 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <svg className="mr-2 h-4 w-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            Exportar CSV
          </button>
        </div>
      </div>

      {/* SummaryStats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" data-purpose="totals-summary">
        <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Total Ganho</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">$12,450.00</p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"></path></svg>
            12% desde o mês passado
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Pago</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">$10,120.50</p>
          <p className="mt-1 text-xs text-slate-400">Desembolsado com sucesso</p>
        </div>
        <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Total Pendente</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">$2,329.50</p>
          <p className="mt-1 text-xs text-blue-600/70">Processando/Validação</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Média de Comissão</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">15.4%</p>
          <p className="mt-1 text-xs text-slate-400">Em 142 vendas</p>
        </div>
      </div>

      {/* FiltersSection */}
      <div className="bg-white p-5 rounded-t-xl border border-blue-100 border-b-0" data-purpose="report-filters">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="relative min-w-[300px]">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              </span>
              <input 
                className="block w-full pl-10 pr-3 py-2 border border-blue-100 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 sm:text-sm transition-all" 
                placeholder="Pesquisar nome da indicação..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Date Range */}
            <div className="flex items-center gap-2">
              <input className="block py-2 px-3 border border-blue-100 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 transition-all outline-none" type="date" />
              <span className="text-slate-400 font-medium">até</span>
              <input className="block py-2 px-3 border border-blue-100 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 transition-all outline-none" type="date" />
            </div>
            {/* Status Filter */}
            <select 
              className="block py-2 pl-3 pr-10 border border-blue-100 rounded-lg sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 transition-all outline-none"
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
              className="text-sm font-semibold text-blue-700 hover:text-blue-900 underline-offset-4 hover:underline transition-all"
              onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
            >
              Limpar todos os filtros
            </button>
          </div>
        </div>
      </div>

      {/* CommissionsTable */}
      <div className="bg-white border border-blue-100 rounded-b-xl shadow-sm overflow-hidden" data-purpose="report-table-container">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-blue-50">
            <thead className="bg-slate-50/80 sticky-header">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Data</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Nome da Indicação</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Valor da Venda</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Taxa de Comissão</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Valor Ganho</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Status</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-blue-900 uppercase tracking-wider" scope="col">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredData.length > 0 ? filteredData.map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{new Date(item.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-400">ID: {item.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">${item.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{item.rate}</td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${item.status === 'Cancelado' ? 'text-slate-400 line-through' : 'text-blue-700'}`}>
                    ${item.earned.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusClasses(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a className="text-blue-700 hover:text-blue-900 font-semibold cursor-pointer" href="#">Detalhes</a>
                  </td>
                </tr>
              )) : (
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
        <div className="bg-slate-50 px-6 py-4 border-t border-blue-50 flex items-center justify-between" data-purpose="table-pagination">
          <div className="text-sm text-slate-600">
            Mostrando <span className="font-bold text-blue-900">1</span> a <span className="font-bold text-blue-900">{filteredData.length}</span> de <span className="font-bold text-blue-900">142</span> resultados
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-1.5 border border-slate-200 bg-white text-slate-400 rounded-lg text-sm font-semibold cursor-not-allowed" disabled>Anterior</button>
            <button className="px-4 py-1.5 border border-blue-200 bg-white text-blue-700 hover:bg-blue-50 rounded-lg text-sm font-semibold transition-colors shadow-sm">Próximo</button>
          </div>
        </div>
      </div>
    </div>
  );
}
