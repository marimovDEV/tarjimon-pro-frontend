import { motion } from 'motion/react';
import { Play, ArrowRight, UserCheck, CheckCircle2, LayoutGrid, BrainCircuit } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  highContrast: boolean;
}

export default function HomeView({ onNavigate, highContrast }: HomeViewProps) {
  return (
    <div className={`pb-20 overflow-x-hidden ${highContrast ? 'contrast-125' : ''}`}>
      
      {/* 1. HERO SECTION (AI Translator Focus) */}
      <section className="relative px-6 md:px-12 pt-16 pb-12 max-w-7xl mx-auto text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary-accent/10 blur-[150px] rounded-full -z-10 pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-3 px-5 py-2.5 bg-on-surface/5 border border-on-surface/10 rounded-full mb-8 backdrop-blur-sm"
        >
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-sans text-[10px] font-extrabold tracking-widest uppercase text-on-surface">
            SignAI Tizimi Ishga Tushdi
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-serif text-5xl md:text-7xl lg:text-[85px] leading-[1.1] italic tracking-tight mb-6 max-w-5xl mx-auto text-on-surface"
        >
          Imo-ishora va nutq o'rtasidagi <span className="text-primary-accent not-italic font-sans font-extrabold tracking-tighter">KO'PRIK.</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-sans text-base md:text-xl text-on-surface-variant max-w-3xl mx-auto leading-relaxed mb-10 font-light"
        >
          Kar va eshituvchi insonlar o'rtasidagi muloqotni AI yordamida real vaqt rejimida tarjima qiling.
        </motion.p>
      </section>

      {/* 2. LIVE DEMO (Camera + Skeleton) */}
      <section className="px-4 md:px-12 pb-20 max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="border border-on-surface/15 rounded-2xl overflow-hidden bg-surface-dim shadow-2xl relative"
        >
          {/* Top Bar simulating camera UI */}
          <div className="h-12 border-b border-on-surface/15 bg-surface flex items-center px-4 justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold tracking-widest text-primary-accent uppercase">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> 
              Jonli Demo
            </div>
          </div>
          
          <div className="aspect-video relative overflow-hidden bg-black group">
            {/* Base Image */}
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_8mJ0bYRP4uEDIrFwpaEVcLt0MSnUX1gCbPzzBiDJkg7V19f7nsbE_ZkMVQN01vUotlsN3JAMNMzFkBT9hniShSSlWsyjyrhGLnlr_MGeIf7NFjTMdrPWFvjxQu-NHiXeb5x3EIxmpwTMvfv1HnGF86hVpfFkgQfmShCBngQQgNxjCf4ABNIsJEeqEFrxRjy8TXjkeWa8UcWS1ANcvdOQGLgHzbA-D4ptyQXt2HpotpOs4tZaGe41pMPLt9xxebVq0gbfpb5zLZz6" 
              className="w-full h-full object-cover opacity-50"
              alt="Sign Language Translation Feed"
            />
            {/* Simulated Hand Tracking Skeleton Overlay */}
            <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
               <svg viewBox="0 0 400 400" className="w-full h-full max-w-[400px] opacity-70 group-hover:scale-105 transition-transform duration-1000">
                  {/* Fake skeleton lines */}
                  <polyline points="200,280 180,220 150,150 140,110" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  <polyline points="180,220 160,160 155,100" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  <polyline points="180,220 190,150 185,90" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  <polyline points="180,220 210,160 215,110" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  <polyline points="200,280 230,240 260,200" fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
                  {/* Fake joint dots */}
                  <circle cx="200" cy="280" r="6" fill="#60a5fa" />
                  <circle cx="180" cy="220" r="5" fill="#60a5fa" />
                  <circle cx="150" cy="150" r="4" fill="#fff" />
                  <circle cx="140" cy="110" r="4" fill="#fff" />
                  <circle cx="160" cy="160" r="4" fill="#fff" />
                  <circle cx="155" cy="100" r="4" fill="#fff" />
                  <circle cx="190" cy="150" r="4" fill="#fff" />
                  <circle cx="185" cy="90" r="4" fill="#fff" />
                  <circle cx="210" cy="160" r="4" fill="#fff" />
                  <circle cx="215" cy="110" r="4" fill="#fff" />
                  <circle cx="230" cy="240" r="4" fill="#fff" />
                  <circle cx="260" cy="200" r="4" fill="#fff" />
               </svg>
            </div>
            
            {/* Action overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20">
              <button 
                onClick={() => onNavigate('translator')}
                className="px-8 py-4 bg-primary-accent text-white uppercase tracking-widest font-bold text-xs rounded-full hover:scale-105 transition-transform flex items-center gap-3 shadow-xl shadow-primary-accent/30 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Tarjimonni Ishga Tushirish
              </button>
            </div>

            {/* Simulated Live Output */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-11/12 max-w-lg z-20">
              <div className="bg-surface/95 backdrop-blur-md border border-on-surface/20 p-4 rounded-xl shadow-2xl text-center">
                <p className="font-serif italic text-2xl text-on-surface">
                  "Salom! Yaxshimisiz?"
                </p>
                <p className="text-[10px] font-mono text-primary-accent uppercase tracking-widest mt-2 font-bold">
                  98.4% aniqlik bilan o'qildi
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. DICTIONARY & STATS (Ijtimoiy Isbot) */}
      <section className="bg-surface border-y border-on-surface/10 py-16 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 space-y-6 text-center md:text-left">
            <h2 className="font-serif italic text-4xl text-on-surface">Tirik Lug'at.</h2>
            <p className="font-sans text-on-surface-variant leading-relaxed">
              Biz O'zbek imo-ishora tilining eng yirik raqamli lug'atini yaratdik. Barcha so'zlar harakat qoidalari va sifatli videolar bilan ta'minlangan.
            </p>
            <button 
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-2 font-bold text-[11px] uppercase tracking-widest text-primary-accent hover:text-white transition-colors cursor-pointer"
            >
              Lug'atga O'tish <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-surface-dim p-6 border border-on-surface/10 text-center">
              <span className="block text-4xl font-serif italic text-primary-accent mb-2">89+</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">Tasdiqlangan imo-ishoralar</span>
            </div>
            <div className="bg-surface-dim p-6 border border-on-surface/10 text-center">
              <span className="block text-4xl font-serif italic text-on-surface mb-2">30</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">Kadr tahlili (FPS)</span>
            </div>
            <div className="bg-surface-dim p-6 border border-on-surface/10 text-center">
              <span className="block text-4xl font-serif italic text-on-surface mb-2">24/7</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">Real-time ishlaydi</span>
            </div>
            <div className="bg-surface-dim p-6 border border-on-surface/10 text-center">
              <span className="block text-4xl font-serif italic text-primary-accent mb-2">AI</span>
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">LSTM arxitekturasi</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALPHABET & LEARNING (Ta'lim Ekotizimi) */}
      <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif italic text-4xl text-on-surface mb-4">Ta'lim Ekotizimi</h2>
          <p className="font-sans text-on-surface-variant max-w-2xl mx-auto">Imo-ishora tilini o'rganish endi juda oson. O'quv platformamiz orqali bilimingizni AI yordamida tekshiring.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Alphabet Block */}
          <div className="border border-on-surface/15 bg-surface-dim p-10 hover:border-primary-accent/50 transition-colors group">
            <LayoutGrid className="w-10 h-10 text-primary-accent mb-6" />
            <h3 className="font-serif text-2xl italic text-on-surface mb-3">Daktil Alifbosi</h3>
            <p className="text-sm font-sans text-on-surface-variant mb-8 line-clamp-2">
              A dan Ya gacha bo'lgan barcha harflarni qo'l harakatlarida o'rganing. Daktil orqali ismlar va atamalarni ko'rsatishni mashq qiling.
            </p>
            <button 
              onClick={() => onNavigate('alphabet')}
              className="text-xs uppercase tracking-widest font-bold text-on-surface group-hover:text-primary-accent flex items-center gap-2 cursor-pointer transition-colors"
            >
              Alifboni ko'rish <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Learning Block */}
          <div className="border border-on-surface/15 bg-surface-dim p-10 hover:border-primary-accent/50 transition-colors group">
            <BrainCircuit className="w-10 h-10 text-primary-accent mb-6" />
            <h3 className="font-serif text-2xl italic text-on-surface mb-3">Mashqlar va Quizlar</h3>
            <p className="text-sm font-sans text-on-surface-variant mb-8 line-clamp-2">
              Videolarni tomosha qilib so'z ma'nosini toping. Kunlik 5 ta yangi ishora "Challenge"i orqali bilimingizni muntazam oshirib boring.
            </p>
            <button 
              onClick={() => onNavigate('learning')}
              className="text-xs uppercase tracking-widest font-bold text-on-surface group-hover:text-primary-accent flex items-center gap-2 cursor-pointer transition-colors"
            >
              O'rganishni boshlash <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. COMMUNITY BLOCK (Ijtimoiy ishonch) */}
      <section className="mt-10 px-6 max-w-4xl mx-auto">
        <div className="bg-primary-accent/10 border border-primary-accent/20 rounded-2xl p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
            <UserCheck className="w-64 h-64 text-primary-accent" />
          </div>
          <div className="relative z-10 space-y-6">
            <h2 className="font-serif italic text-3xl md:text-5xl text-on-surface leading-tight">
              Karlar uchun yaratilgan.<br/>
              Karlar bilan birga yaratilgan.
            </h2>
            <p className="font-sans text-on-surface-variant text-sm md:text-base max-w-xl mx-auto">
              Ushbu platforma shunchaki texnologiya emas — u muloqotdagi to'siqlarni olib tashlash uchun chinakam muhtoj insonlarning maslahatlari va ekspertizasi asosida ishlab chiqilgan ijtimoiy tashabbusdir.
            </p>
            <div className="flex items-center justify-center gap-6 pt-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary-accent" />
                <span className="text-xs font-bold uppercase tracking-widest text-on-surface">Tekshirilgan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary-accent" />
                <span className="text-xs font-bold uppercase tracking-widest text-on-surface">Foydali</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  );
}
