import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayCircle, Info, X, Camera, RefreshCw, CheckCircle2 } from 'lucide-react';
import { SignGesture } from '../types';
import AlphabetPractice from './AlphabetPractice';

interface AlphabetViewProps {
  onNavigate: (view: string) => void;
}

export default function AlphabetView({ onNavigate }: AlphabetViewProps) {
  const [gestures, setGestures] = useState<SignGesture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedLetter, setSelectedLetter] = useState<SignGesture | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [practiceLetter, setPracticeLetter] = useState<SignGesture | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Fake video ref for video playing
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const fetchAlphabet = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8000/api/v1/gestures/");
        if (!res.ok) throw new Error("Backend ulanishida xatolik");
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.results || []);
        
        // Filter only alphabet
        const mapped: SignGesture[] = list
          .filter((g: any) => g.gesture_type === 'alphabet')
          .map((g: any) => ({
            id: String(g.id),
            title: g.word,
            category: 'alphabet',
            isVerified: true,
            imagePlaceholder: g.thumbnail_url || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500&auto=format&fit=crop&q=60',
            description: g.description,
            level: 'Beginner',
            hasVideo: g.has_video,
            aiTrained: g.ai_trained,
            gestureType: 'alphabet'
          }));
        
        // Sort by Uzbek alphabet order (approximate by title length and string compare)
        mapped.sort((a, b) => a.title.localeCompare(b.title, 'uz'));
        
        setGestures(mapped);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAlphabet();
  }, []);

  const startPractice = () => {
    if (gestures.length === 0) return;
    const random = gestures[Math.floor(Math.random() * gestures.length)];
    setPracticeLetter(random);
    setIsPracticeMode(true);
    setIsAnalyzing(false);
  };

  const simulateAnalysis = () => {
    // Deprecated, using real AI in AlphabetPractice
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-accent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 relative pb-32">
      
      {/* Header section */}
      <div className="text-center py-12 px-6 bg-gradient-to-b from-primary-accent/10 to-transparent rounded-3xl border border-white/5">
        <h1 className="text-4xl md:text-6xl font-serif italic font-medium text-white mb-4 tracking-tight">
          O'zbek Imo-Ishora Alifbosi
        </h1>
        <p className="text-on-surface-variant max-w-2xl mx-auto font-sans text-sm md:text-base leading-relaxed">
          Harflarni va barmoq ishoralarini (finger spelling) interaktiv vizual yordamida o'rganing. 
          Bu bo'lim orqali siz tarjimon ishlamagan paytda so'zlarni harflab tushuntirishni o'rganasiz.
        </p>
        
        <button 
          onClick={startPractice}
          className="mt-8 px-8 py-4 bg-primary-accent hover:bg-primary-accent/90 text-white rounded-2xl font-bold uppercase tracking-wider text-sm transition-all shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:shadow-[0_0_40px_rgba(37,99,235,0.5)] cursor-pointer border border-white/10"
        >
          <div className="flex items-center gap-3">
            <Camera className="w-5 h-5" />
            <span>AI Mashq Rejimini Boshlash</span>
          </div>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4">
        {gestures.map((gesture, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
            key={gesture.id}
            onClick={() => setSelectedLetter(gesture)}
            className="aspect-square rounded-2xl bg-surface border border-white/5 flex flex-col items-center justify-center cursor-pointer hover:bg-surface-container-high transition-all hover:scale-105 hover:border-primary-accent/50 group relative overflow-hidden"
          >
            {/* Visual background hint */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10" />
            <img 
              src={gesture.imagePlaceholder} 
              alt={gesture.title}
              className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-opacity"
            />
            
            <span className="text-5xl md:text-6xl font-serif italic text-white z-20 group-hover:text-primary-accent transition-colors drop-shadow-xl">
              {gesture.title}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Large Preview Modal */}
      <AnimatePresence>
        {selectedLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-surface-container-highest border border-white/10 rounded-3xl overflow-hidden shadow-2xl w-full max-w-4xl flex flex-col md:flex-row relative"
            >
              <button 
                onClick={() => setSelectedLetter(null)}
                className="absolute top-4 right-4 z-50 p-3 bg-black/50 hover:bg-black text-white rounded-full transition-colors cursor-pointer backdrop-blur-md"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left: Video / Media */}
              <div className="w-full md:w-1/2 bg-black aspect-square md:aspect-auto relative flex items-center justify-center border-r border-white/5">
                {selectedLetter.hasVideo ? (
                  <div className="text-on-surface-variant flex flex-col items-center gap-4">
                    <PlayCircle className="w-16 h-16 opacity-50" />
                    <span className="font-mono text-sm uppercase tracking-widest">Video mavjud</span>
                  </div>
                ) : (
                  <div className="absolute inset-0">
                    <img 
                      src={selectedLetter.imagePlaceholder}
                      className="w-full h-full object-cover opacity-50"
                      alt={selectedLetter.title}
                    />
                    <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 bg-gradient-to-t from-black via-black/40 to-transparent">
                      <div className="px-4 py-2 rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                        <Info className="w-3.5 h-3.5" />
                        Video kutilmoqda
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Info */}
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-surface-container-lowest">
                <div className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] uppercase font-bold tracking-[0.2em] text-on-surface-variant mb-6 w-max">
                  Daktil Harf
                </div>
                
                <h2 className="text-7xl md:text-8xl font-serif italic text-white mb-6">
                  {selectedLetter.title}
                </h2>
                
                <p className="text-lg text-on-surface-variant leading-relaxed">
                  {selectedLetter.description || `${selectedLetter.title} harfi uchun standart daktil ishorasi.`}
                </p>

                <div className="mt-12 flex gap-4">
                   <button className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold uppercase tracking-wider text-xs transition-colors cursor-pointer">
                     3D Vizualizatsiya
                   </button>
                   <button 
                    onClick={() => {
                      setSelectedLetter(null);
                      setPracticeLetter(selectedLetter);
                      setIsPracticeMode(true);
                    }}
                    className="flex-1 py-4 bg-primary-accent hover:bg-primary-accent/90 text-white border border-primary-accent rounded-2xl font-bold uppercase tracking-wider text-xs transition-colors cursor-pointer shadow-lg shadow-blue-500/20"
                   >
                     Mashq Qilish
                   </button>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Practice Mode Overlay */}
      <AnimatePresence>
        {isPracticeMode && practiceLetter && (
          <AlphabetPractice 
            practiceLetter={practiceLetter} 
            onClose={() => setIsPracticeMode(false)} 
          />
        )}
      </AnimatePresence>

    </div>
  );
}
