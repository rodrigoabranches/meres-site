import { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, DollarSign, Users, Settings, Bell, Copy, Check, Sun, Moon, LogOut, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import SupportButton from '../components/SupportButton';

const REFERRAL_LINK = 'https://meres.com.br/parceiro/ref';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { dark, toggle } = useTheme();
  const [copied, setCopied] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [userName, setUserName] = useState('Usuário');
  const [avatarUrl, setAvatarUrl] = useState('/default-avatar.png');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const bellRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  // Fetch user info
  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // Fetch extended profile data from parceiros_meres
      const { data: profile } = await supabase
        .from('parceiros_meres')
        .select('nome, avatar_url')
        .eq('user_id', user.id)
        .single();
      
      if (profile) {
        if (profile.nome) setUserName(profile.nome);
        if (profile.avatar_url) setAvatarUrl(profile.avatar_url);
        else if (user.user_metadata?.avatar_url) setAvatarUrl(user.user_metadata.avatar_url);
      } else if (user.user_metadata) {
        if (user.user_metadata.full_name) setUserName(user.user_metadata.full_name);
        if (user.user_metadata.avatar_url) setAvatarUrl(user.user_metadata.avatar_url);
      }

      // Fetch notifications
      const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (notifs) {
        setNotifications(notifs.map(n => ({
          ...n,
          time: new Date(n.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
        })));
      }
    }
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    fetchUser();
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(REFERRAL_LINK).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      alert("Erro ao sair: " + error.message);
    } else {
      navigate('/login');
    }
  };

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
      .eq('read', false);

    if (!error) {
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    }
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
    { to: '/dashboard', end: true, icon: <Home className="w-5 h-5 mr-3" />, label: 'Dashboard' },
    { to: '/dashboard/commissions', icon: <DollarSign className="w-5 h-5 mr-3" />, label: 'Comissões' },
    { to: '/dashboard/referrals', icon: <Users className="w-5 h-5 mr-3" />, label: 'Indicações' },
    { to: '/dashboard/settings', icon: <Settings className="w-5 h-5 mr-3" />, label: 'Configurações' },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-screen flex transition-colors duration-200">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col h-screen z-50 transition-transform duration-300 lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} data-purpose="main-navigation-sidebar">
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Mères Logo" 
              className="h-8 w-auto dark:invert transition-all duration-200" 
            />
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map(({ to, end, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-lg group transition-colors ${
                  isActive
                    ? 'sidebar-active shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg group transition-all"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </button>
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <button 
            onClick={() => { navigate('/dashboard/settings'); setMobileMenuOpen(false); }}
            className="w-full flex items-center p-2 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all text-left"
          >
            <img alt="Partner Avatar" className="w-8 h-8 rounded-full object-cover shadow-sm" src={avatarUrl} />
            <div className="ml-3 flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{userName}</p>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Parceiro Mères</p>
            </div>
          </button>
        </div>
      </aside>


      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full lg:ml-64">
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 py-4 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-10 transition-colors duration-200">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl lg:text-2xl font-bold text-slate-800 dark:text-slate-100 truncate">{getPageTitle()}</h1>
          </div>
          <div className="flex items-center space-x-3">

            {/* Dark Mode Toggle */}
            <button
              onClick={toggle}
              title={dark ? 'Modo Claro' : 'Modo Escuro'}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              aria-label="Alternar modo escuro"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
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
                <Bell className="w-6 h-6 text-slate-600 dark:text-slate-300" />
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
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{n.time}</p>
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
          <Outlet context={{ refreshUser: fetchUser }} />
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Confirmar Saída</h3>
              <p className="text-slate-600 dark:text-slate-400">Tem certeza que deseja sair da sua conta?</p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 flex gap-3">
              <button 
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                Não, Voltar
              </button>
              <button 
                onClick={() => { setShowLogoutModal(false); handleLogout(); }}
                className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-rose-500/20 active:scale-95"
              >
                Sim, Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Support Button */}
      <SupportButton />
    </div>
  );
}
