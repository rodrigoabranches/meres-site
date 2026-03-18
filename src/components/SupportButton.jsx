import { useState } from 'react';
import { LifeBuoy, X, Mail, Phone } from 'lucide-react';

const WhatsAppIcon = () => (
  <svg className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

export default function SupportButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Support Button */}
      <button
        onClick={() => setOpen(true)}
        title="Suporte"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xl shadow-blue-500/30 transition-all duration-200 hover:scale-105 active:scale-95 border-2 border-white/20 dark:border-blue-500/30"
        aria-label="Abrir suporte"
      >
        <LifeBuoy size={20} strokeWidth={2.5} />
        <span className="tracking-wide">Suporte</span>
      </button>

      {/* Support Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                  <LifeBuoy size={20} />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">Suporte Mères</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors outline-none"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-8">
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 text-center">
                Precisa de ajuda com o portal ou sobre suas comissões?
              </p>
              <div className="flex flex-col gap-3">
                {/* WhatsApp */}
                <a
                  href="https://wa.me/551121107550"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                >
                  <WhatsAppIcon />
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">WhatsApp</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">(11) 2110-7550</p>
                  </div>
                </a>

                {/* Telefone */}
                <a
                  href="tel:+552136091300"
                  className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                >
                  <Phone size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Telefone</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">(21) 3609-1300</p>
                  </div>
                </a>

                {/* E-mail Suporte */}
                <a
                  href="mailto:suporte@meres.com.br"
                  className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                >
                  <Mail size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">E-mail Suporte</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">suporte@meres.com.br</p>
                  </div>
                </a>

                {/* E-mail Comercial */}
                <a
                  href="mailto:comercial@meres.com.br"
                  className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                >
                  <Mail size={18} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">E-mail Comercial</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">comercial@meres.com.br</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setOpen(false)}
                className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/10 active:scale-95"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
