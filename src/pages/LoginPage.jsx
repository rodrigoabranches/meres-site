import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, X, Mail, Shield, FileText, LifeBuoy, CheckCircle2, Eye, EyeOff, Phone } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [activeModal, setActiveModal] = useState(null); // 'forgot', 'privacy', 'terms', 'support'
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setCredentials({ ...credentials, [e.target.name]: value });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    
    try {
      // Set persistence preference before sign in
      if (credentials.rememberMe) {
        localStorage.setItem('meres_remember_me', 'true');
      } else {
        localStorage.removeItem('meres_remember_me');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) {
        if (error.message === 'Invalid login credentials') {
          setErrorMsg('E-mail ou senha incorretos. Por favor, tente novamente.');
        } else {
          setErrorMsg(error.message);
        }
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg('Ocorreu um erro inesperado. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    setResetSuccess(false);
    
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
      redirectTo: `${window.location.origin}/dashboard/settings`,
    });

    if (error) {
      alert("Erro ao enviar e-mail: " + error.message);
    } else {
      setResetSuccess(true);
      setTimeout(() => {
        setResetSuccess(false);
        setActiveModal(null);
      }, 5000);
    }
    setResetLoading(false);
  };

  return (
    <div className="main-background min-h-screen w-full flex items-center justify-center font-sans antialiased text-slate-900 dark:text-slate-100 p-4 relative transition-colors duration-200 bg-slate-50 dark:bg-slate-950">
      {/* Theme Toggle Button */}
      <button 
        onClick={toggle}
        className="absolute top-6 right-6 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm z-20"
      >
        {dark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <main className="w-full max-w-md" data-purpose="login-container">
        {/* Branding */}
        <header className="text-center mb-8" data-purpose="branding-area">
          <div className="inline-flex items-center justify-center mb-4">
            <img 
              src="/logo.png" 
              alt="Mères Logo" 
              className="h-12 w-auto dark:invert transition-all duration-200" 
            />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Portal do Parceiro</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2 font-medium">Bem-vindo de volta! Por favor, insira seus dados.</p>
        </header>

        {/* LoginCard */}
        <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 transition-colors" data-purpose="login-card">
          
          {errorMsg && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errorMsg}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSignIn}>
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="email">Endereço de E-mail</label>
              <input className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-slate-50 dark:bg-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500" id="email" name="email" placeholder="nome@empresa.com" required type="email" value={credentials.email} onChange={handleChange} />
            </div>
            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="password">Senha</label>
                <button 
                  type="button"
                  onClick={() => setActiveModal('forgot')}
                  className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <input 
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-slate-50 dark:bg-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 pr-12" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  required 
                  type={showPassword ? "text" : "password"} 
                  value={credentials.password} 
                  onChange={handleChange} 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input className="h-4 w-4 text-blue-600 focus:ring-blue-600 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 rounded cursor-pointer transition-colors" id="rememberMe" name="rememberMe" type="checkbox" checked={credentials.rememberMe} onChange={handleChange} />
              <label className="ml-2 block text-sm text-slate-700 dark:text-slate-300 font-medium cursor-pointer" htmlFor="rememberMe">Lembrar de mim por 30 dias</label>
            </div>
            {/* Submit Button */}
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-lg shadow-lg shadow-blue-200 dark:shadow-blue-900/10 transition-all duration-200 flex items-center justify-center gap-2" type="submit">
              Entrar
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
              </svg>
            </button>
          </form>
        </section>

        {/* FooterLinks */}
        <footer className="mt-8 text-center" data-purpose="secondary-actions">
          <p className="text-slate-600 dark:text-slate-400 font-medium">
            Não tem uma conta de parceiro?{' '}
            <Link to="/register" className="font-bold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors">
              Criar conta
            </Link>
          </p>
          {/* Supplemental links */}
          <nav className="mt-6 flex justify-center space-x-4 text-xs text-slate-500 dark:text-slate-400 font-semibold transition-colors">
            <button onClick={() => setActiveModal('privacy')} className="hover:text-blue-600 dark:hover:text-blue-400">Política de Privacidade</button>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <button onClick={() => setActiveModal('terms')} className="hover:text-blue-600 dark:hover:text-blue-400">Termos de Serviço</button>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <button onClick={() => setActiveModal('support')} className="hover:text-blue-600 dark:hover:text-blue-400">Suporte</button>
          </nav>
        </footer>
      </main>

      {/* Modal System */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setActiveModal(null)}>
          <div 
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 transition-colors">
                  {activeModal === 'forgot' && <Mail size={20} />}
                  {activeModal === 'privacy' && <Shield size={20} />}
                  {activeModal === 'terms' && <FileText size={20} />}
                  {activeModal === 'support' && <LifeBuoy size={20} />}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 transition-colors">
                  {activeModal === 'forgot' && 'Recuperar Senha'}
                  {activeModal === 'privacy' && 'Política de Privacidade'}
                  {activeModal === 'terms' && 'Termos de Serviço'}
                  {activeModal === 'support' && 'Suporte Mères'}
                </h3>
              </div>
              <button 
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors outline-none"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8">
              {activeModal === 'forgot' && (
                <div className="space-y-6">
                  {resetSuccess ? (
                    <div className="text-center py-4 space-y-4 animate-in fade-in zoom-in duration-300">
                      <div className="inline-flex items-center justify-center p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full transition-colors">
                        <CheckCircle2 size={32} />
                      </div>
                      <div className="space-y-2">
                        <p className="font-bold text-slate-900 dark:text-slate-100">E-mail enviado!</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Verifique sua caixa de entrada para redefinir sua senha.</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleResetPassword} className="space-y-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400">Insira seu e-mail cadastrado e enviaremos um link para você escolher uma nova senha.</p>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">E-mail</label>
                        <input 
                          required
                          type="email"
                          placeholder="seu@email.com"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                        />
                      </div>
                      <button 
                        disabled={resetLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/10 disabled:opacity-50 transition-all flex items-center justify-center"
                        type="submit"
                      >
                        {resetLoading ? 'Enviando...' : 'Enviar Link de Recuperação'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activeModal === 'privacy' && (
                <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar transition-colors">
                  <p className="font-bold text-slate-800 dark:text-slate-200">1. Coleta de Dados</p>
                  <p>Coletamos dados necessários para a gestão de sua parceria, incluindo nome, e-mail e informações bancárias para pagamentos de comissões.</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">2. Uso das Informações</p>
                  <p>Seus dados são usados exclusivamente para: Processar solicitações, Gerenciar indicações e Cumprir obrigações legais.</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200">3. Segurança</p>
                  <p>Utilizamos tecnologias de criptografia de ponta (Supabase Auth/DB) para garantir que seus dados permaneçam privados e seguros.</p>
                </div>
              )}

              {activeModal === 'terms' && (
                <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar transition-colors">
                  <p className="font-bold text-slate-800 dark:text-slate-200">Termos de Uso Mères</p>
                  <p>Ao se tornar um parceiro, você concorda em agir com ética e profissionalismo ao indicar nossos serviços de endereços fiscais.</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>As comissões são pagas conforme as regras de elegibilidade vigentes.</li>
                    <li>A Mères reserva-se o direito de rescindir parcerias que violem nossas diretrizes de marca.</li>
                    <li>Sua conta é pessoal e intransferível.</li>
                  </ul>
                </div>
              )}

              {activeModal === 'support' && (
                <div className="space-y-6 text-center animate-in fade-in duration-300">
                  <p className="text-sm text-slate-600 dark:text-slate-400 transition-colors">Precisa de ajuda com o portal ou sobre suas comissões?</p>
                  <div className="flex flex-col gap-3">
                    <a 
                      href="https://wa.me/551121107550"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                    >
                      <svg className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">WhatsApp</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">(11) 2110-7550</p>
                      </div>
                    </a>
                    <a 
                      href="tel:+552136091300"
                      className="flex items-center justify-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                    >
                      <Phone size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Telefone</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">(21) 3609-1300</p>
                      </div>
                    </a>
                    <a 
                      href="mailto:suporte@meres.com.br"
                      className="flex items-center justify-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                    >
                      <Mail size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">E-mail Suporte</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">suporte@meres.com.br</p>
                      </div>
                    </a>
                    <a 
                      href="mailto:comercial@meres.com.br"
                      className="flex items-center justify-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                    >
                      <Mail size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">E-mail Comercial</p>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">comercial@meres.com.br</p>
                      </div>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 transition-colors">
              <button 
                onClick={() => setActiveModal(null)}
                className="px-8 py-2.5 bg-brand-primary hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/10 active:scale-95"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
