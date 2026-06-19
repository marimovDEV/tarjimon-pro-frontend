import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Flame, CheckCircle2, Lock, PlayCircle, Star, Target, Zap, Clock, ShieldAlert, HeartPulse, GraduationCap, X, ChevronRight, Camera } from 'lucide-react';
import { SignGesture } from '../types';

interface LearningViewProps {
  onNavigate: (view: string) => void;
}

// Mock Categories
const LEARNING_PATHS = [
  { id: 'alifbo', title: 'Alifbo', description: 'Boshlang\'ich 29 ta harf', icon: Target, total: 29, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'kundalik', title: 'Kundalik Muloqot', description: 'Salom, Rahmat, Yordam...', icon: Flame, total: 15, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'tibbiyot', title: 'Tibbiyot', description: 'Shifokor, Dori, Og\'riq...', icon: HeartPulse, total: 20, color: 'text-red-500', bg: 'bg-red-500/10' },
  { id: 'oila', title: 'Oila va Do\'stlar', description: 'Ota, Ona, Aka, Uka...', icon: Star, total: 10, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  { id: 'talim', title: 'Ta\'lim', description: 'Maktab, O\'qituvchi, Kitob...', icon: GraduationCap, total: 12, color: 'text-green-500', bg: 'bg-green-500/10' },
  { id: 'favqulodda', title: 'Favqulodda Vaziyat', description: 'Yordam bering, Xavf...', icon: ShieldAlert, total: 8, color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

export default function LearningView({ onNavigate }: LearningViewProps) {
  // Stats State
  const [streak, setStreak] = useState(3); // Mock streak
  const [learnedCount, setLearnedCount] = useState(12); // Mock learned words
  
  // Modal State
  const [activeCourse, setActiveCourse] = useState<string | null>(null);
  const [lessonStep, setLessonStep] = useState<number>(0);
  const [quizAnswered, setQuizAnswered] = useState<boolean>(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  // Lesson Steps: 0 = Intro/Video, 1 = Quiz, 2 = AI Practice
  const renderLessonModal = () => {
    if (!activeCourse) return null;
    const course = LEARNING_PATHS.find(p => p.id === activeCourse);
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-on-surface/80 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-surface w-full max-w-3xl flex flex-col overflow-hidden border border-on-surface/20 shadow-2xl rounded-[2rem]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-on-surface/10">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${course?.bg}`}>
                {course?.icon && (() => { const Icon = course.icon; return <Icon className={`w-6 h-6 ${course.color}`} />; })()}
              </div>
              <div>
                <h3 className="font-serif text-2xl italic">{course?.title}</h3>
                <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">1-dars • Boshlang'ich</p>
              </div>
            </div>
            <button 
              onClick={() => { setActiveCourse(null); setLessonStep(0); setQuizAnswered(false); }}
              className="p-2 hover:bg-on-surface/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content Body based on step */}
          <div className="p-8 flex-grow">
            {lessonStep === 0 && (
              <div className="space-y-6">
                <div className="aspect-video bg-black rounded-xl overflow-hidden relative border border-white/10">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircle className="w-16 h-16 text-white/50" />
                  </div>
                </div>
                <div>
                  <h4 className="text-3xl font-serif italic mb-2">Salom</h4>
                  <p className="text-on-surface-variant leading-relaxed text-sm">
                    Kaftingizni peshonangizga qo'yib, ozgina oldinga eging. Bu o'zbek imo-ishora tilida salomlashishni bildiradi.
                  </p>
                </div>
                <div className="bg-surface-dim p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary-accent mb-1 block">Misol</span>
                  <p className="text-sm">"Assalomu alaykum, ishlaringiz yaxshimi?" gapida ishlatiladi.</p>
                </div>
              </div>
            )}

            {lessonStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary-accent mb-2 block">Bilimni sinash</span>
                  <h4 className="text-3xl font-serif italic">Videodagi ishora qaysi so'zni anglatadi?</h4>
                </div>
                
                <div className="aspect-video bg-black rounded-xl overflow-hidden relative border border-white/10 max-w-md mx-auto mb-8">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircle className="w-16 h-16 text-white/50" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {['Rahmat', 'Salom', 'Yordam', 'Kechirasiz'].map((choice) => {
                    const isCorrect = choice === 'Salom';
                    const isSelected = selectedAnswer === choice;
                    let btnClass = "border-white/10 hover:border-white/30 hover:bg-white/5";
                    
                    if (quizAnswered) {
                      if (isCorrect) btnClass = "bg-green-500/20 border-green-500 text-green-400";
                      else if (isSelected && !isCorrect) btnClass = "bg-red-500/20 border-red-500 text-red-400";
                      else btnClass = "opacity-50 border-white/5";
                    }

                    return (
                      <button
                        key={choice}
                        disabled={quizAnswered}
                        onClick={() => {
                          setSelectedAnswer(choice);
                          setQuizAnswered(true);
                        }}
                        className={`p-4 border rounded-xl font-bold transition-all cursor-pointer text-left ${btnClass}`}
                      >
                        {choice}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {lessonStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary-accent mb-2 block">AI Mashq</span>
                  <h4 className="text-3xl font-serif italic">Endi o'zingiz sinab ko'ring</h4>
                  <p className="text-on-surface-variant text-sm mt-2">Kameraga qarab "Salom" ishorasini ko'rsating</p>
                </div>

                <div className="aspect-video bg-black rounded-2xl overflow-hidden relative border border-white/10 w-full max-w-2xl mx-auto flex items-center justify-center">
                   {/* Scanning Animation */}
                   <div className="absolute inset-0 pointer-events-none">
                     <div className="w-full h-[2px] bg-primary-accent shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scan" />
                   </div>
                   
                   <div className="text-center">
                     <Camera className="w-12 h-12 text-white/20 mx-auto mb-4" />
                     <p className="text-white/40 font-mono text-xs tracking-widest uppercase animate-pulse">Kamera kutilmoqda...</p>
                   </div>
                   
                   <div className="absolute bottom-6 bg-surface/80 backdrop-blur-md px-6 py-3 rounded-full border border-white/10 flex items-center gap-3">
                     <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                     <span className="text-xs font-mono font-bold tracking-widest uppercase">92% Moslik</span>
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="p-6 border-t border-on-surface/10 bg-surface-dim flex justify-between items-center">
            <div className="flex gap-2">
              {[0, 1, 2].map((step) => (
                <div key={step} className={`h-2 rounded-full transition-all ${lessonStep >= step ? 'w-8 bg-primary-accent' : 'w-4 bg-on-surface/10'}`} />
              ))}
            </div>
            
            <button 
              onClick={() => {
                if (lessonStep < 2) {
                  if (lessonStep === 1 && !quizAnswered) return; // Prevent skipping quiz
                  setLessonStep(s => s + 1);
                } else {
                  // Finish Course
                  setLearnedCount(c => c + 1);
                  setActiveCourse(null);
                  setLessonStep(0);
                }
              }}
              className={`px-8 py-3 rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center gap-2 ${(lessonStep === 1 && !quizAnswered) ? 'opacity-50 cursor-not-allowed bg-on-surface/10' : 'bg-primary-accent hover:bg-primary-accent/90 text-white cursor-pointer'}`}
            >
              <span>{lessonStep === 2 ? 'Tugatish' : 'Keyingisi'}</span>
              {lessonStep !== 2 && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="space-y-12 max-w-5xl mx-auto pb-20 animate-fade-in select-none">
      
      {/* Top Dashboard: Stats & Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface border border-on-surface/10 rounded-3xl p-6 flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/10 flex items-center justify-center">
            <Flame className="w-8 h-8 text-orange-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Kunlik Streak</p>
            <h3 className="font-serif text-4xl italic">{streak} <span className="text-xl">kun</span></h3>
          </div>
        </div>

        <div className="bg-surface border border-on-surface/10 rounded-3xl p-6 flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center">
            <Award className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">O'rganildi</p>
            <h3 className="font-serif text-4xl italic">{learnedCount} <span className="text-xl">ishora</span></h3>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary-accent/20 to-transparent border border-primary-accent/30 rounded-3xl p-6 flex flex-col justify-center relative overflow-hidden group cursor-pointer hover:border-primary-accent transition-colors">
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 group-hover:opacity-20 transition-opacity">
            <Clock className="w-24 h-24" />
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary-accent mb-2">Spaced Repetition</p>
            <h3 className="font-serif text-2xl italic mb-1">Qayta takrorlash</h3>
            <p className="text-xs text-on-surface-variant">5 ta ishora sizni kutmoqda</p>
          </div>
        </div>
      </div>

      {/* Learning Paths (Duolingo Style) */}
      <div>
        <div className="mb-8">
          <h2 className="font-serif text-4xl italic mb-3">O'quv Yo'lakchalari</h2>
          <p className="text-on-surface-variant">O'zingizga qulay mavzuni tanlang va bosqichma-bosqich o'rganing.</p>
        </div>

        <div className="relative">
          {/* Vertical Path Line */}
          <div className="absolute left-8 top-12 bottom-12 w-1 bg-on-surface/10 rounded-full hidden md:block" />

          <div className="space-y-6">
            {LEARNING_PATHS.map((path, idx) => {
              const isLocked = idx > 1; // Mock unlocking logic
              const progress = idx === 0 ? 100 : idx === 1 ? 40 : 0;
              
              return (
                <div 
                  key={path.id} 
                  onClick={() => !isLocked && setActiveCourse(path.id)}
                  className={`relative flex items-center gap-6 p-6 rounded-3xl border transition-all ${isLocked ? 'bg-surface-dim border-transparent opacity-60 cursor-not-allowed' : 'bg-surface border-on-surface/10 hover:border-primary-accent/50 hover:shadow-lg cursor-pointer group'}`}
                >
                  {/* Path Node Indicator (Desktop) */}
                  <div className={`hidden md:flex w-16 h-16 shrink-0 rounded-full items-center justify-center border-4 z-10 ${isLocked ? 'bg-surface-dim border-on-surface/10' : progress === 100 ? 'bg-green-500/20 border-green-500 text-green-500' : 'bg-surface border-primary-accent'}`}>
                    {isLocked ? <Lock className="w-6 h-6 text-on-surface-variant" /> : progress === 100 ? <CheckCircle2 className="w-8 h-8" /> : <div className="w-4 h-4 bg-primary-accent rounded-full animate-pulse" />}
                  </div>

                  <div className="flex-grow flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${isLocked ? 'bg-on-surface/5' : path.bg}`}>
                        <path.icon className={`w-7 h-7 ${isLocked ? 'text-on-surface-variant/50' : path.color}`} />
                      </div>
                      <div>
                        <h4 className="font-serif text-2xl italic mb-1 group-hover:text-primary-accent transition-colors">{path.title}</h4>
                        <p className="text-xs text-on-surface-variant">{path.description}</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full md:w-48 space-y-2">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-on-surface/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${progress === 100 ? 'bg-green-500' : 'bg-primary-accent'}`} 
                          style={{ width: `${progress}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Badges & Achievements section */}
      <div>
        <h2 className="font-serif text-3xl italic mb-6">Yutuqlar</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface border border-on-surface/10 rounded-2xl p-6 text-center group cursor-pointer hover:border-yellow-500/50 transition-colors">
            <div className="w-16 h-16 mx-auto rounded-full bg-yellow-500/10 border-2 border-yellow-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Zap className="w-8 h-8 text-yellow-500" />
            </div>
            <h5 className="font-bold text-sm">Tezkor Boshlanish</h5>
            <p className="text-xs text-on-surface-variant mt-1">1 kunda 10 ta so'z</p>
          </div>
          
          <div className="bg-surface border border-on-surface/10 rounded-2xl p-6 text-center opacity-50 grayscale">
            <div className="w-16 h-16 mx-auto rounded-full bg-on-surface/10 border-2 border-on-surface/20 flex items-center justify-center mb-4">
              <Star className="w-8 h-8 text-on-surface-variant" />
            </div>
            <h5 className="font-bold text-sm">Yarim Marra</h5>
            <p className="text-xs text-on-surface-variant mt-1">50 ta ishora</p>
          </div>
          
          <div className="bg-surface border border-on-surface/10 rounded-2xl p-6 text-center opacity-50 grayscale">
            <div className="w-16 h-16 mx-auto rounded-full bg-on-surface/10 border-2 border-on-surface/20 flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-on-surface-variant" />
            </div>
            <h5 className="font-bold text-sm">Professional</h5>
            <p className="text-xs text-on-surface-variant mt-1">100 ta ishora</p>
          </div>
          
          <div className="bg-surface border border-on-surface/10 rounded-2xl p-6 text-center opacity-50 grayscale">
            <div className="w-16 h-16 mx-auto rounded-full bg-on-surface/10 border-2 border-on-surface/20 flex items-center justify-center mb-4">
              <Flame className="w-8 h-8 text-on-surface-variant" />
            </div>
            <h5 className="font-bold text-sm">Uzluksiz</h5>
            <p className="text-xs text-on-surface-variant mt-1">7 kunlik streak</p>
          </div>
        </div>
      </div>

      {/* Render Modal if Active */}
      <AnimatePresence>
        {renderLessonModal()}
      </AnimatePresence>
    </div>
  );
}
