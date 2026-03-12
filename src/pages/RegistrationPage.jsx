import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RegistrationPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    website: '',
    category: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Auth Supabase: Sign Up
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.name,
          website: formData.website,
          category: formData.category
        }
      }
    });

    if (error) {
       alert("Erro ao criar conta: " + error.message);
    } else {
       alert("Conta criada com sucesso! Verifique seu e-mail para confirmação.");
       navigate('/login');
    }
  };

  return (
    <div className="flex-grow flex flex-col hero-bg min-h-screen w-full relative">
      {/* Header */}
      <header className="w-full py-6 px-8 absolute top-0 z-10 flex justify-between items-center" data-purpose="main-navigation">
        <div className="flex items-center gap-2">
          <img 
            src="/logo.png" 
            alt="Mères Logo" 
            className="h-8 w-auto dark:invert transition-all duration-200" 
          />
        </div>
        <nav className="hidden md:flex items-center gap-8">
          <a className="text-slate-600 hover:text-brand-primary transition-colors text-sm font-medium" href="#">Benefícios</a>
          <a className="text-slate-600 hover:text-brand-primary transition-colors text-sm font-medium" href="#">Casos de Estudo</a>
          <a className="text-slate-600 hover:text-brand-primary transition-colors text-sm font-medium" href="#">FAQ</a>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center py-24 px-4 mt-16 md:mt-0">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Hero Text Section */}
          <section className="text-slate-900 space-y-6 px-4 lg:px-0">
            <h1 className="text-4xl lg:text-6xl font-extrabold leading-tight">
              Vamos Construir o Futuro dos <span className="text-brand-primary">Negócios Juntos.</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
              Junte-se ao nosso ecossistema de parceiros de elite. Tenha acesso a ferramentas exclusivas, suporte dedicado e a uma comunidade de líderes do setor impulsionando o crescimento global.
            </p>
            <div className="flex flex-col gap-4 pt-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-light flex items-center justify-center border border-brand-accent/20">
                  <svg className="w-4 h-4 text-brand-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                </div>
                <span className="text-slate-700 font-medium">25% de Participação nos Lucros por 24 Meses</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-light flex items-center justify-center border border-brand-accent/20">
                  <svg className="w-4 h-4 text-brand-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                  </svg>
                </div>
                <span className="text-slate-700 font-medium">Suporte Técnico Prioritário</span>
              </div>
            </div>
          </section>

          {/* Registration Form */}
          <section className="flex justify-center lg:justify-end">
            <div className="glass-effect p-8 lg:p-10 rounded-2xl shadow-xl w-full max-w-md border border-slate-200" data-purpose="registration-card">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900">Registro de Parceiro</h2>
                <p className="text-slate-500 mt-2 text-sm">Complete o formulário abaixo para iniciar sua inscrição.</p>
              </div>
              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* Full Name Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="name">Nome Completo</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all placeholder:text-slate-400 bg-slate-50/50" id="name" name="name" placeholder="João da Silva" required type="text" value={formData.name} onChange={handleChange} />
                </div>
                {/* Email Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="email">E-mail Comercial</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all placeholder:text-slate-400 bg-slate-50/50" id="email" name="email" placeholder="joao@empresa.com" required type="email" value={formData.email} onChange={handleChange} />
                </div>
                {/* Website Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="website">Site da Empresa</label>
                  <div className="relative flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-200 bg-slate-100 text-slate-500 text-sm">https://</span>
                    <input className="w-full px-4 py-3 rounded-r-lg border border-slate-200 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all placeholder:text-slate-400 bg-slate-50/50" id="website" name="website" placeholder="www.exemplo.com" type="text" value={formData.website} onChange={handleChange} />
                  </div>
                </div>
                {/* Password Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="password">Senha</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all placeholder:text-slate-400 bg-slate-50/50" id="password" name="password" placeholder="••••••••" required type="password" value={formData.password} onChange={handleChange} />
                </div>
                {/* Category Field */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="category">Categoria de Negócio</label>
                  <select className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent outline-none transition-all bg-slate-50/50" id="category" name="category" required value={formData.category} onChange={handleChange}>
                    <option disabled value="">Selecione uma categoria</option>
                    <option value="agency">Agência de Marketing</option>
                    <option value="saas">Software/SaaS</option>
                    <option value="consultancy">Consultoria de Negócios</option>
                    <option value="ecommerce">Soluções E-commerce</option>
                    <option value="other">Outros</option>
                  </select>
                </div>
                {/* Submit Button */}
                <div className="pt-2">
                  <button className="w-full bg-brand-primary hover:bg-brand-hover text-white font-bold py-4 rounded-lg shadow-lg shadow-brand-primary/20 transition-all transform active:scale-[0.98]" type="submit">
                    Junte-se Agora
                  </button>
                </div>
                <p className="text-[11px] text-center text-slate-400 mt-4 leading-relaxed">
                  Ao clicar em "Junte-se Agora", você concorda com nossos <a className="underline text-brand-primary" href="#">Termos de Serviço</a> e <a className="underline text-brand-primary" href="#">Política de Privacidade</a>.
                </p>
                <p className="text-sm text-center text-slate-500 mt-4">
                  Já tem uma conta?{' '}
                  <Link to="/login" className="font-bold text-brand-primary hover:text-brand-hover hover:underline transition-colors">
                    Entrar
                  </Link>
                </p>
              </form>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white py-8 border-t border-slate-100 mt-auto" data-purpose="footer-info">
        <div className="max-w-6xl mx-auto w-full px-4 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
          <p>© 2023 GrowthNetwork Inc. Todos os direitos reservados.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a className="hover:text-brand-primary" href="#">Suporte</a>
            <a className="hover:text-brand-primary" href="#">Conformidade</a>
            <a className="hover:text-brand-primary" href="#">Configurações de Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
