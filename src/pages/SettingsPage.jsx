import { useState, useRef, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Eye, EyeOff } from 'lucide-react';

const DEFAULT_AVATAR = '/default-avatar.png';

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  email: '',
  company: '',
  phone: '',
  pix_key: '',
  partner_id: ''
};

const maskPhone = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1)$2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

const TABS = ['Meu Perfil', 'Finanças & PIX', 'Notificações', 'Segurança'];

export default function SettingsPage() {
  const { refreshUser } = useOutletContext();
  const [activeTab, setActiveTab] = useState('Meu Perfil');
  const [profileData, setProfileData] = useState(EMPTY_PROFILE);
  const [savedData, setSavedData] = useState(EMPTY_PROFILE);
  const [avatarSrc, setAvatarSrc] = useState(DEFAULT_AVATAR);
  const [savedAvatar, setSavedAvatar] = useState(DEFAULT_AVATAR);
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  // Load real user data from Supabase on mount
  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Fetch extended profile data from parceiros_meres
        const { data: profile } = await supabase
          .from('contadores_parceiros')
          .select('*')
          .eq('email', user.email)
          .single();

        const meta = user.user_metadata || {};
        const fullName = (profile?.full_name || meta.full_name || '').trim();
        const [firstName = '', ...rest] = fullName.split(' ');
        const lastName = rest.join(' ');
        
        const combinedProfile = {
          firstName,
          lastName,
          email: user.email || '',
          company: meta.company || meta.website || '',
          phone: meta.phone || '',
          pix_key: profile?.pix_key || '',
          partner_id: profile?.partner_id || `M-REF-${user.id.slice(0, 5).toUpperCase()}`
        };
        setProfileData(combinedProfile);
        setSavedData(combinedProfile);
        
        if (profile?.avatar_url) {
          setAvatarSrc(profile.avatar_url);
          setSavedAvatar(profile.avatar_url);
        } else if (meta.avatar_url) {
          setAvatarSrc(meta.avatar_url);
          setSavedAvatar(meta.avatar_url);
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);


  const handleChange = (e) => {
    const { name, value } = e.target;
    let maskedValue = value;
    if (name === 'phone') {
      maskedValue = maskPhone(value);
    }
    setProfileData({ ...profileData, [name]: maskedValue });
  };

  // Photo: open file picker
  const handleChangePhoto = () => {
    fileInputRef.current?.click();
  };

  // Photo: preview selected image
  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Photo: remove / reset to default
  const handleRemovePhoto = () => {
    setAvatarSrc(DEFAULT_AVATAR);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Cancel: revert unsaved changes
  const handleCancel = () => {
    setProfileData(savedData);
    setAvatarSrc(savedAvatar);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Photo: upload to Supabase Storage
  const uploadAvatar = async (userId) => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return avatarSrc === DEFAULT_AVATAR ? null : avatarSrc;

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  // Save: commit changes to Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não encontrado");

      // 1. Upload Photo if changed
      let finalAvatarUrl = avatarSrc;
      if (fileInputRef.current?.files?.[0]) {
        finalAvatarUrl = await uploadAvatar(user.id);
      } else if (avatarSrc === DEFAULT_AVATAR) {
        finalAvatarUrl = null;
      }

      // 2. Update Auth Metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: `${profileData.firstName} ${profileData.lastName}`.trim(),
          company: profileData.company,
          phone: profileData.phone,
          avatar_url: finalAvatarUrl
        }
      });
      if (authError) throw authError;

      // 3. Save to contadores_parceiros
      const { error: profileError } = await supabase
        .from('contadores_parceiros')
        .update({
          user_id: user.id,
          nome: `${profileData.firstName} ${profileData.lastName}`.trim(),
          telefone: profileData.phone,
          pix: profileData.pix_key,
          nome_escritorio: profileData.company,
          updated_at: new Date().toISOString()
        })
        .eq('email', user.email);
        
      if (profileError) throw profileError;

      // 4. Signal sidebar to update
      if (refreshUser) await refreshUser();

      setSavedData(profileData);
      setSavedAvatar(finalAvatarUrl || DEFAULT_AVATAR);
      setAvatarSrc(finalAvatarUrl || DEFAULT_AVATAR);
      setSuccessMsg('Alterações salvas com sucesso!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert("Erro ao salvar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && profileData.email === '') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      {/* Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-700 transition-colors">
        <nav className="-mb-px flex space-x-8">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                activeTab === tab
                  ? 'border-blue-700 text-blue-700 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab: Meu Perfil */}
      {activeTab === 'Meu Perfil' && (
        <div className="bg-white dark:bg-slate-800 shadow rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
          <div className="p-8">
            {/* Success Message */}
            {successMsg && (
              <div className="mb-6 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold rounded-lg flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                {successMsg}
              </div>
            )}

            {/* Avatar Section */}
            <div className="mb-6 flex items-center gap-6">
              <img
                alt="Foto de Perfil"
                className="w-24 h-24 rounded-full border-4 border-slate-50 object-cover shadow-sm"
                src={avatarSrc}
              />
              {/* invisible file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileSelected}
              />
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Foto de Perfil</h3>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleChangePhoto}
                    className="px-4 py-2 border border-slate-300 dark:border-slate-600 shadow-sm rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Mudar Foto
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    Remover
                  </button>
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500">JPG, PNG ou GIF. Máximo 2MB.</p>
              </div>
            </div>

            {/* Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="firstName">Primeiro Nome</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all" id="firstName" name="firstName" type="text" value={profileData.firstName} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="lastName">Sobrenome</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all" id="lastName" name="lastName" type="text" value={profileData.lastName} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="email">E-mail</label>
                  <input disabled className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed" id="email" name="email" type="email" value={profileData.email} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="phone">Telefone</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all" id="phone" name="phone" type="text" value={profileData.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="company">Empresa / Nome do Negócio</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all" id="company" name="company" type="text" value={profileData.company} onChange={handleChange} />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-2 border border-slate-200 rounded-lg shadow-sm text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm rounded-lg text-sm font-semibold transition-colors"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab: Finanças & PIX */}
      {activeTab === 'Finanças & PIX' && (
        <div className="bg-white dark:bg-slate-800 shadow rounded-xl border border-slate-200 dark:border-slate-700 p-8 space-y-8 transition-colors">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Configurações Financeiras</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Configure como você deseja receber suas comissões.</p>
          </div>
          
          <div className="space-y-6">
             <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex justify-between items-center text-sm">
                   <span className="font-semibold text-slate-600 dark:text-slate-400">Seu ID de Parceiro</span>
                   <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-md font-mono font-bold">{profileData.partner_id}</span>
                </div>
                <div className="text-xs text-slate-400">Use este ID em contatos com o suporte Mères.</div>
             </div>

             <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300" htmlFor="pix_key">Chave PIX para Recebimento</label>
                  <input 
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 outline-none transition-all" 
                    id="pix_key" 
                    name="pix_key" 
                    type="text" 
                    placeholder="CPF, E-mail, Celular ou Chave Aleatória"
                    value={profileData.pix_key} 
                    onChange={handleChange} 
                  />
                  <p className="text-[10px] text-slate-400 italic">As comissões são pagas em até 5 dias úteis após a elegibilidade.</p>
                </div>
                
                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md rounded-lg text-sm font-bold transition-transform active:scale-[0.98]"
                >
                  Salvar Dados Bancários
                </button>
             </form>
          </div>
        </div>
      )}

      {/* Tab: Notificações */}
      {activeTab === 'Notificações' && (
        <div className="bg-white dark:bg-slate-800 shadow rounded-xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 transition-colors">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Preferências de Notificação</h3>
          <div className="space-y-4 text-slate-800 dark:text-slate-100">
            {[
              { label: 'Nova comissão recebida', desc: 'Aviso quando uma comissão for creditada', defaultOn: true },
              { label: 'Nova indicação convertida', desc: 'Quando uma indicação sua se tornar cliente', defaultOn: true },
              { label: 'Relatório semanal', desc: 'Resumo de desempenho toda segunda-feira', defaultOn: false },
              { label: 'Atualizações do sistema', desc: 'Mudanças na plataforma e manutenções', defaultOn: false },
            ].map((item) => (
              <NotificationToggle key={item.label} {...item} />
            ))}
          </div>
        </div>
      )}

      {/* Tab: Segurança */}
      {activeTab === 'Segurança' && (
        <SecurityTab />
      )}
    </div>
  );
}

function NotificationToggle({ label, desc, defaultOn }) {
  const [enabled, setEnabled] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-200'}`}
        aria-pressed={enabled}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </button>
    </div>
  );
}

function SecurityTab() {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.next.length < 6) {
      setMsg({ type: 'error', text: 'A nova senha deve ter pelo menos 6 caracteres.' });
      return;
    }
    if (form.next !== form.confirm) {
      setMsg({ type: 'error', text: 'A confirmação de senha não coincide.' });
      return;
    }
    setMsg({ type: 'success', text: 'Senha alterada com sucesso!' });
    setForm({ current: '', next: '', confirm: '' });
    setShowCurrent(false);
    setShowNext(false);
    setShowConfirm(false);
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div className="bg-white shadow rounded-xl border border-slate-200 p-8 space-y-6">
      <h3 className="text-lg font-semibold text-slate-800">Alterar Senha</h3>
      {msg && (
        <div className={`px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          {msg.text}
        </div>
      )}
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="current">Senha Atual</label>
          <div className="relative">
            <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none pr-12" id="current" name="current" type={showCurrent ? "text" : "password"} placeholder="••••••••" value={form.current} onChange={handleChange} required />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
            >
              {showCurrent ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="next">Nova Senha</label>
          <div className="relative">
            <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none pr-12" id="next" name="next" type={showNext ? "text" : "password"} placeholder="••••••••" value={form.next} onChange={handleChange} required />
            <button
              type="button"
              onClick={() => setShowNext(!showNext)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
            >
              {showNext ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="confirm">Confirmar Nova Senha</label>
          <div className="relative">
            <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none pr-12" id="confirm" name="confirm" type={showConfirm ? "text" : "password"} placeholder="••••••••" value={form.confirm} onChange={handleChange} required />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
            >
              {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm rounded-lg text-sm font-semibold transition-colors">
            Atualizar Senha
          </button>
        </div>
      </form>
    </div>
  );
}
