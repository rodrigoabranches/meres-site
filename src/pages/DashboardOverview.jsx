import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function DashboardOverview() {
  const chartData = {
    labels: ['01 Mai', '07 Mai', '14 Mai', '21 Mai', '28 Mai'],
    datasets: [
      {
        fill: true,
        label: 'Desempenho',
        data: [100, 180, 120, 240, 280],
        borderColor: '#2563eb', // text-blue-600
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8' }, // slate-400
      },
      y: {
        display: false,
        beginAtZero: true,
      },
    },
  };

  const referrals = [
    { name: 'John Smith', initials: 'JS', time: '2 horas atrás', status: 'Ativo', bgIcon: 'bg-blue-100 text-blue-700', bgBadge: 'bg-emerald-100 text-emerald-800' },
    { name: 'Robert White', initials: 'RW', time: '5 horas atrás', status: 'Pendente', bgIcon: 'bg-sky-100 text-sky-700', bgBadge: 'bg-amber-100 text-amber-800' },
    { name: 'Maria K.', initials: 'MK', time: '1 dia atrás', status: 'Ativo', bgIcon: 'bg-indigo-100 text-indigo-700', bgBadge: 'bg-emerald-100 text-emerald-800' },
    { name: 'David Lee', initials: 'DL', time: '2 dias atrás', status: 'Expirado', bgIcon: 'bg-slate-100 text-slate-700', bgBadge: 'bg-rose-100 text-rose-800' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Bar */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-purpose="statistics-overview">
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <p className="text-sm font-medium text-slate-500">Ganhos Totais</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900">$12,840.50</h2>
            <span className="ml-2 text-sm font-medium text-emerald-600">↑ 12%</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <p className="text-sm font-medium text-slate-500">Comissões Pendentes</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900">$1,420.00</h2>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <p className="text-sm font-medium text-slate-500">Cliques</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900">45,201</h2>
            <span className="ml-2 text-sm font-medium text-emerald-600">↑ 8.4%</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
          <p className="text-sm font-medium text-slate-500">Conversões</p>
          <div className="mt-2 flex items-baseline">
            <h2 className="text-3xl font-bold text-slate-900">1,204</h2>
            <span className="ml-2 text-sm font-medium text-red-600">↓ 2.1%</span>
          </div>
        </div>
      </section>

      {/* Main Dashboard Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Performance Chart Container */}
        <section className="lg:col-span-2 bg-white rounded-xl border border-slate-200 card-shadow p-6" data-purpose="performance-chart-section">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold text-slate-800">Desempenho ao Longo do Tempo</h3>
            <select className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2 outline-none">
              <option>Últimos 30 Dias</option>
              <option>Últimos 6 Meses</option>
              <option>No Ano</option>
            </select>
          </div>
          {/* Chart implementation instead of SVG static */}
          <div className="h-72 w-full bg-slate-50 rounded-lg p-4 relative overflow-hidden" id="chart-container">
             <Line data={chartData} options={chartOptions} />
          </div>
        </section>

        {/* Recent Referrals List */}
        <section className="bg-white rounded-xl border border-slate-200 card-shadow p-6" data-purpose="recent-referrals-section">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-800">Indicações Recentes</h3>
            <a className="text-sm font-medium text-blue-600 hover:text-blue-800" href="#">Ver Todas</a>
          </div>
          <div className="space-y-4">
            {referrals.map((ref, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-slate-100 hover:bg-slate-50 transition cursor-pointer">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${ref.bgIcon}`}>
                    {ref.initials}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-semibold text-slate-900">{ref.name}</p>
                    <p className="text-xs text-slate-500">{ref.time}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${ref.bgBadge}`}>{ref.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
