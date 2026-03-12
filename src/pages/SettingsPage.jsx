import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const DEFAULT_AVATAR = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyUUF0bqivx88__iw3Xn8HFFYU7MKBjiCVNLFgARiSgRGxdv2xqJlPl-jl8luj9JqWFmyC9iGFPVvSc1723TJQrHDoKW1L-nJTIhE-SCLi-LlIMoW5NfXdOKuh2SRBiBLkcd9hs17BMdMYKpnUzGmq-DGh6ug0MNxpSGV1cdu463_gKyF2M5frXTy796GqqBKOSPmqoAHLLXMeAEi2LJ1Cq3lenxdLK_ZMT5V9V3rKNELEecO45fmxx11ezzCBzSkEY1hM_6mtXTKI';

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  email: '',
  company: '',
  phone: '',
};

const TABS = ['Meu Perfil', 'Detalhes de Pagamento', 'Notiticações', 'Segurança'];

export default function SettingsPage() {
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
        const meta = user.user_metadata || {};
        const fullName = (meta.full_name || '').trim();
        const [firstName = '', ...rest] = fullName.split(' ');
        const lastName = rest.join(' ');
        const profile = {
          firstName,
          lastName,
          email: user.email || '',
          company: meta.company || meta.website || '',
          phone: meta.phone || '',
        };
        setProfileData(profile);
        setSavedData(profile);
      }
      setLoading(false);
    };
    loadUser();
  }, []);


  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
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

  // Save: commit changes
  const handleSubmit = (e) => {
    e.preventDefault();
    setSavedData(profileData);
    setSavedAvatar(avatarSrc);
    setSuccessMsg('Alterações salvas com sucesso!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8">
      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8">
          {['Meu Perfil', 'Detalhes de Pagamento', 'Notificações', 'Segurança'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab: Meu Perfil */}
      {activeTab === 'Meu Perfil' && (
        <div className="bg-white shadow rounded-xl border border-slate-200 overflow-hidden">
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
                <h3 className="text-lg font-semibold text-slate-900">Foto de Perfil</h3>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleChangePhoto}
                    className="px-4 py-2 border border-slate-300 shadow-sm rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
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
                <p className="text-xs text-slate-400">JPG, PNG ou GIF. Máximo 2MB.</p>
              </div>
            </div>

            {/* Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700" htmlFor="firstName">Nome</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-slate-900" id="firstName" name="firstName" type="text" value={profileData.firstName} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700" htmlFor="lastName">Sobrenome</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-slate-900" id="lastName" name="lastName" type="text" value={profileData.lastName} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700" htmlFor="email">Endereço de E-mail</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-slate-900" id="email" name="email" type="email" value={profileData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700" htmlFor="phone">Número de Telefone</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-slate-900" id="phone" name="phone" type="text" value={profileData.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-slate-700" htmlFor="company">Empresa / Nome do Negócio</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none text-slate-900" id="company" name="company" type="text" value={profileData.company} onChange={handleChange} />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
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

      {/* Tab: Detalhes de Pagamento */}
      {activeTab === 'Detalhes de Pagamento' && (
        <div className="bg-white shadow rounded-xl border border-slate-200 p-8 space-y-6">
          <h3 className="text-lg font-semibold text-slate-800">Detalhes de Pagamento</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-7 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">VISA</div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">•••• •••• •••• 4242</p>
                  <p className="text-xs text-slate-500">Expira 12/2026</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">Padrão</span>
            </div>
            <button className="w-full py-3 border-2 border-dashed border-slate-200 text-slate-500 rounded-lg text-sm font-semibold hover:border-blue-400 hover:text-blue-600 transition-colors">
              + Adicionar Novo Método de Pagamento
            </button>
          </div>
        </div>
      )}

      {/* Tab: Notificações */}
      {activeTab === 'Notificações' && (
        <div className="bg-white shadow rounded-xl border border-slate-200 p-8 space-y-6">
          <h3 className="text-lg font-semibold text-slate-800">Preferências de Notificação</h3>
          <div className="space-y-4">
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
          <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" id="current" name="current" type="password" placeholder="••••••••" value={form.current} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="next">Nova Senha</label>
          <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" id="next" name="next" type="password" placeholder="••••••••" value={form.next} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="confirm">Confirmar Nova Senha</label>
          <input className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none" id="confirm" name="confirm" type="password" placeholder="••••••••" value={form.confirm} onChange={handleChange} required />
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
