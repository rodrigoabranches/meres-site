import { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, DollarSign, Users, Settings, Bell, Copy, Check, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';

const REFERRAL_LINK = 'https://partner.growthnetwork.com/ref/ajohnson88';

const MOCK_NOTIFICATIONS = [
  { id: 1, text: 'Nova comissão de R$ 367,50 creditada.', time: '2 min atrás', read: false },
  { id: 2, text: 'John Smith aceitou seu convite de indicação.', time: '1 hora atrás', read: false },
  { id: 3, text: 'Relatório semanal disponível para download.', time: '3 horas atrás', read: true },
  { id: 4, text: 'Sua conta foi verificada com sucesso.', time: '1 dia atrás', read: true },
];

export default function DashboardLayout() {
  const location = useLocation();
  const { dark, toggle } = useTheme();
  const [copied, setCopied] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [userName, setUserName] = useState('Usuário');
  const bellRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);

    // Fetch user info
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.user_metadata) {
        setUserName(user.user_metadata.full_name || user.email.split('@')[0]);
      }
    };
    fetchUser();

    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(REFERRAL_LINK).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Visão Geral';
      case '/dashboard/commissions': return 'Relatório de Comissões';
      case '/dashboard/referrals': return 'Rede de Indicações';
      case '/dashboard/settings': return 'Configurações da Conta';
      default: return 'Painel';
    }
  };

  const navItems = [
    { to: '/dashboard', end: true, icon: <Home className="w-5 h-5 mr-3" />, label: 'Início' },
    { to: '/dashboard/commissions', icon: <DollarSign className="w-5 h-5 mr-3" />, label: 'Comissões' },
    { to: '/dashboard/referrals', icon: <Users className="w-5 h-5 mr-3" />, label: 'Indicações' },
    { to: '/dashboard/settings', icon: <Settings className="w-5 h-5 mr-3" />, label: 'Configurações' },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-screen flex transition-colors duration-200">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col h-screen sticky top-0 transition-colors duration-200" data-purpose="main-navigation-sidebar">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Mères Logo" 
              className="h-8 w-auto dark:invert transition-all duration-200" 
            />
          </div>
        </div>
        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map(({ to, end, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-lg group transition-colors ${
                  isActive
                    ? 'sidebar-active'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center">
            <img alt="Partner Avatar" className="w-8 h-8 rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDyUUF0bqivx88__iw3Xn8HFFYU7MKBjiCVNLFgARiSgRGxdv2xqJlPl-jl8luj9JqWFmyC9iGFPVvSc1723TJQrHDoKW1L-nJTIhE-SCLi-LlIMoW5NfXdOKuh2SRBiBLkcd9hs17BMdMYKpnUzGmq-DGh6ug0MNxpSGV1cdu463_gKyF2M5frXTy796GqqBKOSPmqoAHLLXMeAEi2LJ1Cq3lenxdLK_ZMT5V9V3rKNELEecO45fmxx11ezzCBzSkEY1hM_6mtXTKI" />
            <div className="ml-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{userName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Parceiro Ouro</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-4 px-8 flex items-center justify-between sticky top-0 z-10 transition-colors duration-200">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{getPageTitle()}</h1>
          <div className="flex items-center space-x-3">

            {/* Dark Mode Toggle */}
            <button
              onClick={toggle}
              title={dark ? 'Modo Claro' : 'Modo Escuro'}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors"
              aria-label="Alternar modo escuro"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Referral Button */}
            <button
              onClick={handleCopyReferral}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                copied ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {copied ? <><Check className="w-4 h-4" /> Link Copiado!</> : <><Copy className="w-4 h-4" /> Gerar Link de Indicação</>}
            </button>

            {/* Bell */}
            <div className="relative" ref={bellRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Notificações"
              >
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-bold ring-2 ring-white dark:ring-slate-800">
                    {unreadCount}
                  </span>
                )}
                <Bell className="w-6 h-6 text-slate-500 dark:text-slate-300" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Notificações</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs font-semibold text-blue-600 hover:underline">
                        Marcar todas como lidas
                      </button>
                    )}
                  </div>
                  <ul className="divide-y divide-slate-100 dark:divide-slate-700 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <li key={n.id} className={`px-4 py-3 flex gap-3 items-start ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}>
                        <span className={`mt-1.5 flex-shrink-0 w-2 h-2 rounded-full ${!n.read ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
                        <div>
                          <p className="text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">{n.text}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{n.time}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700 text-center">
                    <button className="text-xs font-semibold text-blue-600 hover:underline">
                      Ver todas as notificações
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
