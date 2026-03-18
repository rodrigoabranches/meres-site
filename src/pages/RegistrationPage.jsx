import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Eye, EyeOff } from 'lucide-react';
import AboutUsModal from '../components/AboutUsModal';

const maskCPF = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const maskPhone = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1)$2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

// Smart Pix key detection and masking
const detectPixType = (value) => {
  const digits = value.replace(/\D/g, '');
  if (value.includes('@')) return 'email';
  if (digits.length <= 11 && /^\d+$/.test(digits)) {
    if (digits.length === 11) return 'cpf';
    if (digits.length === 10 || digits.length === 11) return 'telefone';
    return 'cpf';
  }
  if (digits.length === 14) return 'cnpj';
  if (/^[a-f0-9\-]{32,}$/i.test(value.replace(/\s/g, ''))) return 'aleatoria';
  return 'outro';
};

const maskPixCPF = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const maskPixPhone = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1)$2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

const getPixMasked = (value) => {
  const digits = value.replace(/\D/g, '');
  // If looks like email, no mask
  if (value.includes('@')) return value;
  // If only digits, decide by length
  if (/^[\d.\-/]+$/.test(value)) {
    if (digits.length <= 11) return maskPixCPF(value);
    return value;
  }
  return value;
};

const getPixHint = (value) => {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  if (value.includes('@')) return 'E-mail';
  if (digits.length === 11 && !value.includes('(')) return 'CPF';
  if (value.includes('(') || (digits.length >= 10 && digits.length <= 11)) return 'Telefone';
  if (digits.length === 14) return 'CNPJ';
  if (value.length >= 32) return 'Chave Aleatória';
  return '';
};


export default function RegistrationPage() {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);
  const [formData, setFormData] = useState({
    // Shared
    email: '',
    password: '',
    // Personal
    fullName: '',
    cpf: '',
    birthDate: '',
    profession: '',
    civilStatus: '',
    // New fields
    phone: '',
    pix: '',
    segmento: '',
    escritorio: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let maskedValue = value;

    if (name === 'cpf') {
      maskedValue = maskCPF(value);
    } else if (name === 'phone') {
      maskedValue = maskPhone(value);
    } else if (name === 'pix') {
      maskedValue = getPixMasked(value);
    }

    setFormData({ ...formData, [name]: maskedValue });
  };

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      // Basic validation
      const requiredFields = ['fullName', 'cpf', 'email', 'password'];
        
      for (const field of requiredFields) {
        if (!formData[field]) {
          throw new Error(`O campo ${field} é obrigatório.`);
        }
      }

      if (formData.password.length < 6) {
        throw new Error("A senha deve ter pelo menos 6 caracteres.");
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            user_type: 'PF',
            cpf: formData.cpf,
            profession: formData.profession || '',
            civilStatus: formData.civilStatus || '',
            birthDate: formData.birthDate,
            phone: formData.phone || '',
            pix: formData.pix || '',
            segmento: formData.segmento || '',
            escritorio: formData.escritorio || '',
          }
        }
      });

      if (signUpError) throw signUpError;

      // The profile is now created automatically via database trigger handle_new_meres_partner
      // which reads the metadata we just sent.

      // Send registration data to n8n webhook (fire-and-forget, don't block redirect)
      try {
        const webhookPayload = {
          tipo_cadastro: 'PF',
          email: formData.email,
          senha: formData.password,
          nome_completo: formData.fullName || null,
          cpf: formData.cpf || null,
          data_nascimento: formData.birthDate || null,
          profissao: formData.profession || null,
          estado_civil: formData.civilStatus || null,
          telefone: formData.phone || null,
          pix: formData.pix || null,
          segmento: formData.segmento || null,
          escritorio: formData.escritorio || null,
          user_id: data?.user?.id || null,
          registered_at: new Date().toISOString(),
        };

        fetch('https://n8n.meres.app/webhook/6518b599-de85-4f53-99c0-867ff83550e2', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(webhookPayload),
        }).catch(() => {}); // Silently ignore webhook errors to not affect the user experience
      } catch (webhookErr) {
        console.warn('Webhook n8n não enviado:', webhookErr);
      }

      // Direct redirect to dashboard instead of login
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col hero-bg min-h-screen w-full relative transition-colors duration-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="w-full py-6 px-8 absolute top-0 z-10 flex justify-between items-center" data-purpose="main-navigation">
        <div className="flex items-center gap-2">
          <img 
            src="/logo.png" 
            alt="Mères Logo" 
            className="h-8 w-auto dark:invert transition-all duration-200" 
          />
        </div>
        <nav className="flex items-center gap-4 md:gap-8">
          <div className="hidden md:flex items-center gap-8">
            <a className="text-slate-600 dark:text-slate-400 hover:text-brand-primary dark:hover:text-brand-accent transition-colors text-sm font-medium" href="#">Benefícios</a>
            <button 
              onClick={() => setIsAboutUsOpen(true)}
              className="text-slate-600 dark:text-slate-400 hover:text-brand-primary dark:hover:text-brand-accent transition-colors text-sm font-medium"
            >
              Sobre Nós
            </button>
            <a className="text-slate-600 dark:text-slate-400 hover:text-brand-primary dark:hover:text-brand-accent transition-colors text-sm font-medium" href="#">FAQ</a>
          </div>
          <button 
            onClick={toggle}
            className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-all shadow-sm"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center py-24 px-4 mt-16 md:mt-0">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Hero Text Section (Hidden on small screens or adjusted for new layout) */}
          <section className="hidden lg:block space-y-6 px-4 lg:px-0">
            <h1 className="text-4xl lg:text-6xl font-extrabold leading-tight text-slate-900 dark:text-slate-50">
              Sua Jornada de Parceiro <span className="text-brand-primary">Mères Começa Aqui.</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
              Escolha o tipo de cadastro e forneça os dados necessários para iniciarmos nossa parceria estratégica de endereços fiscais.
            </p>
            <div className="flex flex-col gap-4 pt-4">
               {/* Benefits simplified for larger form layout */}
               <div className="flex items-center gap-3">
                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Sun className="w-4 h-4 text-brand-primary" />
                 </div>
                 <span className="text-slate-700 dark:text-slate-300">Acesso imediato ao portal</span>
               </div>
               <div className="flex items-center gap-3">
                 <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Sun className="w-4 h-4 text-brand-primary" />
                 </div>
                 <span className="text-slate-700 dark:text-slate-300">Suporte técnico dedicado</span>
               </div>
            </div>
          </section>

          {/* Registration Form */}
          <section className="flex justify-center lg:justify-end w-full">
            <div className="bg-white dark:bg-slate-800 p-8 lg:p-10 rounded-2xl shadow-xl w-full max-w-2xl border border-slate-200 dark:border-slate-700 transition-colors" data-purpose="registration-card">
              


              <form className="space-y-6" onSubmit={handleSubmit}>
                
                {errorMsg && (
                  <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1 md:col-span-2">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Nome completo</label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="Nome completo" name="fullName" value={formData.fullName} onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">CPF</label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="000.000.000-00" name="cpf" maxLength="14" value={formData.cpf} onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Data de Nascimento</label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" type="date" name="birthDate" max={new Date().toISOString().split('T')[0]} value={formData.birthDate} onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Profissão</label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="Profissão" name="profession" value={formData.profession} onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Telefone</label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="(00)00000-0000" name="phone" maxLength="15" value={formData.phone} onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Estado Civil</label>
                       <select className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" name="civilStatus" value={formData.civilStatus} onChange={handleChange}>
                         <option value="">Selecione</option>
                         <option value="solteiro">Solteiro(a)</option>
                         <option value="casado">Casado(a)</option>
                         <option value="divorciado">Divorciado(a)</option>
                         <option value="viuvo">Viúvo(a)</option>
                       </select>
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Segmento</label>
                       <select className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" name="segmento" value={formData.segmento} onChange={handleChange}>
                         <option value="">Selecione</option>
                         <option value="contabilidade">Contabilidade</option>
                         <option value="juridico">Jurídico</option>
                         <option value="financeiro">Financeiro</option>
                         <option value="consultoria">Consultoria</option>
                         <option value="tecnologia">Tecnologia</option>
                         <option value="saude">Saúde</option>
                         <option value="educacao">Educação</option>
                         <option value="outro">Outro</option>
                       </select>
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                         Chave Pix
                         {formData.pix && (
                           <span className="ml-2 text-xs font-normal px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400">
                             {getPixHint(formData.pix)}
                           </span>
                         )}
                       </label>
                       <input
                         className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100"
                         placeholder="CPF, e-mail, telefone ou chave aleatória"
                         name="pix"
                         value={formData.pix}
                         onChange={handleChange}
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                         Escritório <span className="font-normal text-slate-400">(opcional)</span>
                       </label>
                       <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="Nome do escritório" name="escritorio" value={formData.escritorio} onChange={handleChange} />
                    </div>
                  </div>

                <div className="space-y-1">
                     <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">E-mail</label>
                     <input className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100" placeholder="E-mail" name="email" value={formData.email} onChange={handleChange} />
                  </div>

                {/* Password for both */}
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Senha</label>
                  <div className="relative">
                    <input 
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-900 dark:text-slate-100 pr-12" 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      name="password" 
                      value={formData.password} 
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

                {/* Navigation Buttons */}
                <div className="flex justify-center items-center gap-4 pt-6">
                  <Link to="/" className="px-8 py-3 rounded-lg border border-blue-600 text-blue-600 font-semibold hover:bg-blue-50 transition-colors">
                    Voltar
                  </Link>
                  <button type="submit" className="px-10 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all">
                    Próximo
                  </button>
                </div>
                
                <div className="mt-6 text-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Já possui uma conta?{' '}
                    <Link to="/login" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">
                      Entrar
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 py-8 border-t border-slate-100 dark:border-slate-800 mt-auto transition-colors" data-purpose="footer-info">
        <div className="max-w-6xl mx-auto w-full px-4 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500 dark:text-slate-400">
          <p>© 2024 Mères. Todos os direitos reservados.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a className="hover:text-brand-primary dark:hover:text-blue-400 transition-colors" href="#">Suporte</a>
            <a className="hover:text-brand-primary dark:hover:text-blue-400 transition-colors" href="#">Conformidade</a>
            <a className="hover:text-brand-primary dark:hover:text-blue-400 transition-colors" href="#">Configurações de Cookies</a>
          </div>
        </div>
      </footer>

      {/* About Us Modal */}
      <AboutUsModal 
        isOpen={isAboutUsOpen} 
        onClose={() => setIsAboutUsOpen(false)} 
      />
    </div>
  );
}
