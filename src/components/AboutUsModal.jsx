import { X, Heart, Sparkles, Users, Target, Rocket } from 'lucide-react';

export default function AboutUsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-8 md:p-12 space-y-12">
          {/* Hero Section */}
          <header className="text-center space-y-4">
            <h2 className="text-sm font-bold text-brand-primary uppercase tracking-widest">Nossa Essência</h2>
            <h1 className="text-4xl md:text-5xl font-black text-white">Cultura Mères</h1>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Mais do que uma empresa de endereços fiscais, somos um ecossistema de crescimento focado em pessoas e excelência.
            </p>
          </header>

          {/* Values Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 hover:border-blue-500/50 transition-all group">
              <Users className="w-10 h-10 text-blue-500 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-3">1. Foco em Pessoas</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                "O crescimento da empresa depende do nosso crescimento." Valorizamos cada membro da equipe e cliente como base fundamental para resolver problemas de forma clara e rápida.
              </p>
            </div>

            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 hover:border-purple-500/50 transition-all group">
              <Sparkles className="w-10 h-10 text-purple-500 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-3">2. Encantamento</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Deslumbrar o cliente em cada detalhe. Entregar mais do que foi pedido, com mais verdade e resultado. É fazer melhor sempre, para o cliente e para os pares.
              </p>
            </div>

            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 hover:border-rose-500/50 transition-all group">
              <Heart className="w-10 h-10 text-rose-500 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-3">3. Comprometimento</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Uma conduta pessoal refletida no trabalho. É bancar a visão da empresa mesmo nos momentos mais difíceis, com o objetivo de fazer dar certo custe o que custar.
              </p>
            </div>

            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 hover:border-amber-500/50 transition-all group">
              <Target className="w-10 h-10 text-amber-500 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-3">4. Desconforto na Zona de Conforto</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                A essência é melhorar o que já está funcionando. É ser curioso, trabalhar com unidade e aprender constantemente com quem já trilhou o caminho.
              </p>
            </div>

            <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 hover:border-emerald-500/50 transition-all group">
              <Rocket className="w-10 h-10 text-emerald-500 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-3">5. Garra</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Brilho no olho e busca pela excelência máxima. A pergunta interna é constante: "Eu posso fazer melhor que isso?". Se a resposta for sim, faça.
              </p>
            </div>
          </section>

          {/* Mission & Vision */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
            <div className="bg-blue-600/5 p-8 rounded-2xl border border-blue-600/20 space-y-4">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <Target className="w-6 h-6 text-blue-500" />
                Missão / Propósito
              </h3>
              <p className="text-slate-300 leading-relaxed italic text-lg">
                "Ajudar o pequeno empreendedor que está começando... não deixar essas empresas e empreendedores terem seus sonhos de empreender morrer."
              </p>
            </div>
            <div className="bg-emerald-600/5 p-8 rounded-2xl border border-emerald-600/20 space-y-4">
              <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-emerald-500" />
                Visão
              </h3>
              <p className="text-slate-300 leading-relaxed text-lg">
                Ser a referência nacional para quem quer começar um negócio, oferecendo suporte e conhecimento para quem precisa decolar ou já está rodando.
              </p>
            </div>
          </section>

          {/* Closing */}
          <footer className="text-center pt-8">
            <p className="text-slate-500 text-sm">© 2024 Mères • Cultura de Resultados e Encantamento</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
