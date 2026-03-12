import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setCredentials({ ...credentials, [e.target.name]: value });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    
    // Auth Supabase: Sign In
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password
    });

    // Handle Optional Remember Me (Local storage vs Session storage is handled via Supabase settings, so we just sign in)

    if (error) {
       alert("Erro ao entrar: " + error.message);
    } else {
       navigate('/dashboard');
    }
  };

  return (
    <div className="main-background min-h-screen w-full flex items-center justify-center font-sans antialiased text-slate-900 p-4 relative">
      <main className="w-full max-w-md" data-purpose="login-container">
        {/* Branding */}
        <header className="text-center mb-8" data-purpose="branding-area">
          <div className="inline-flex items-center justify-center mb-4">
            <img 
              src="/logo.png" 
              alt="Mères Logo" 
              className="h-12 w-auto" 
            />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Portal do Parceiro</h1>
          <p className="text-slate-600 mt-2 font-medium">Bem-vindo de volta! Por favor, insira seus dados.</p>
        </header>

        {/* LoginCard */}
        <section className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8" data-purpose="login-card">
          <form className="space-y-6" onSubmit={handleSignIn}>
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700" htmlFor="email">Endereço de E-mail</label>
              <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-slate-50 placeholder-slate-400" id="email" name="email" placeholder="nome@empresa.com" required type="email" value={credentials.email} onChange={handleChange} />
            </div>
            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700" htmlFor="password">Senha</label>
                <a className="text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline" href="#">Esqueceu a senha?</a>
              </div>
              <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-slate-50 placeholder-slate-400" id="password" name="password" placeholder="••••••••" required type="password" value={credentials.password} onChange={handleChange} />
            </div>
            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input className="h-4 w-4 text-blue-600 focus:ring-blue-600 border-slate-300 rounded cursor-pointer" id="rememberMe" name="rememberMe" type="checkbox" checked={credentials.rememberMe} onChange={handleChange} />
              <label className="ml-2 block text-sm text-slate-700 font-medium cursor-pointer" htmlFor="rememberMe">Lembrar de mim por 30 dias</label>
            </div>
            {/* Submit Button */}
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-lg shadow-lg shadow-blue-200 transition-all duration-200 flex items-center justify-center gap-2" type="submit">
              Entrar
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
              </svg>
            </button>
          </form>
        </section>

        {/* FooterLinks */}
        <footer className="mt-8 text-center" data-purpose="secondary-actions">
          <p className="text-slate-600 font-medium">
            Não tem uma conta de parceiro?{' '}
            <Link to="/" className="font-bold text-blue-700 hover:text-blue-800 hover:underline">
              Criar conta
            </Link>
          </p>
          {/* Supplemental links */}
          <nav className="mt-6 flex justify-center space-x-4 text-xs text-slate-500 font-semibold">
            <a className="hover:text-blue-600" href="#">Política de Privacidade</a>
            <span className="text-slate-300">•</span>
            <a className="hover:text-blue-600" href="#">Termos de Serviço</a>
            <span className="text-slate-300">•</span>
            <a className="hover:text-blue-600" href="#">Suporte</a>
          </nav>
        </footer>
      </main>
    </div>
  );
}
