import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, PlayCircle, CheckCircle2, AlertOctagon, Info, ArrowRight, X, Play, 
  Pause, SlidersHorizontal, BookOpen, Loader2, Star, Trophy, RefreshCw, 
  Calendar, Check, GraduationCap, Bookmark, Award
} from 'lucide-react';
import { SignGesture } from '../types';
import { GESTURE_LIBRARY } from '../data';

interface LibraryViewProps {
  initialTab?: 'all' | 'alphabet' | 'learning' | 'quiz';
  onTriggerInTranslator?: (gestureId: string) => void;
  onNavigate?: (view: string) => void;
}

export default function LibraryView({ initialTab = 'all', onTriggerInTranslator, onNavigate }: LibraryViewProps) {
  // Search and Category Chips state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('Barcha');
  const [statusFilter, setStatusFilter] = useState<'all' | 'with_video' | 'no_video' | 'ai_ready' | 'pdf'>('all');
  
  // Dynamic Gestures Database State
  const [gestures, setGestures] = useState<SignGesture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI Panels state
  const [selectedSign, setSelectedSign] = useState<SignGesture | null>(null);
  // Premium Features States (localStorage persisted)
  const [favorites, setFavorites] = useState<string[]>([]);
  const [learnedGestures, setLearnedGestures] = useState<string[]>([]);
  const [isAutoplay, setIsAutoplay] = useState<boolean>(true);

  // Alphabet List
  const alphabet = [
    'Barcha', 'A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'X', 'Y', 'Z', "O'", "G'", "Sh", "Ch"
  ];

  const categories = [
    { id: 'all', label: 'Barcha belgilar' },
    { id: 'favorites', label: '⭐ Sevimlilar' },
    { id: 'Oila', label: '🏠 Oila' },
    { id: 'Tibbiyot', label: '🏥 Tibbiyot' },
    { id: "Ta'lim", label: '🎓 Ta\'lim' },
    { id: 'Ish', label: '💼 Ish' },
    { id: 'Favqulodda', label: '🚨 Favqulodda' },
    { id: 'Transport', label: '🚗 Transport' },
    { id: 'basics', label: 'Asoslar' },
    { id: 'daily', label: 'Kundalik' }
  ];

  // Load Persistence from localStorage on mount
  useEffect(() => {
    try {
      const savedFavorites = localStorage.getItem('sign_favorites');
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

      const savedLearned = localStorage.getItem('sign_learned');
      if (savedLearned) setLearnedGestures(JSON.parse(savedLearned));

      const savedAutoplay = localStorage.getItem('sign_autoplay');
      if (savedAutoplay !== null) setIsAutoplay(JSON.parse(savedAutoplay));
    } catch (e) {
      console.error("Local storage loading error:", e);
    }
  }, []);

  // Sync favorites with localStorage
  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter(favId => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem('sign_favorites', JSON.stringify(updated));
  };

  // Sync learned gestures checklist
  const toggleLearned = (id: string) => {
    let updated;
    if (learnedGestures.includes(id)) {
      updated = learnedGestures.filter(learnedId => learnedId !== id);
    } else {
      updated = [...learnedGestures, id];
    }
    setLearnedGestures(updated);
    localStorage.setItem('sign_learned', JSON.stringify(updated));
  };

  // Toggle global autoplay
  const toggleAutoplay = () => {
    const updated = !isAutoplay;
    setIsAutoplay(updated);
    localStorage.setItem('sign_autoplay', JSON.stringify(updated));
  };

  // Helper mapper to transform backend model format to UI model format
  const mapBackendGestureToSignGesture = (g: any): SignGesture => {
    
    let category: string = g.category_name || 'daily';
    // Map backend difficulty to frontend level
    let level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner';
    if (g.difficulty === 'medium') level = 'Intermediate';
    else if (g.difficulty === 'hard') level = 'Advanced';

    const title = g.word.charAt(0).toUpperCase() + g.word.slice(1);
    
    let imagePlaceholder = g.thumbnail_url;
    if (!imagePlaceholder) {
      const placeholders = [
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?w=500&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=60',
      ];
      const index = Math.abs(g.id || 0) % placeholders.length;
      imagePlaceholder = placeholders[index];
    }

    // Parse JSON description from PDF dictionary data
    let motionDescription = undefined;
    let exampleSentence = undefined;
    let descriptionText = g.description || "";

    try {
      if (descriptionText.startsWith("{") && descriptionText.endsWith("}")) {
        const parsed = JSON.parse(descriptionText);
        motionDescription = parsed.motion;
        exampleSentence = parsed.example;
        descriptionText = parsed.motion || g.description;
      }
    } catch (e) {
      // Fallback
    }

    return {
      id: String(g.id || g.word.toLowerCase()),
      title,
      category,
      isVerified: true,
      isEssential: category === 'Favqulodda' || category === 'Tibbiyot',
      imagePlaceholder,
      description: descriptionText,
      level,
      videoUrl: g.video_url || undefined,
      motionDescription,
      exampleSentence,
      hasVideo: g.has_video || false,
      hasThumbnail: g.has_thumbnail || false,
      aiTrained: g.ai_trained || false,
      source: g.source || 'pdf',
      gestureType: g.gesture_type || 'word'
    };
  };

  useEffect(() => {
    const fetchGestures = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8000/api/v1/gestures/");
        if (!res.ok) {
          throw new Error("Imo-ishoralar ma'lumotlar bazasiga ulanib bo'lmadi.");
        }
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.results || []);
        
        if (list.length > 0) {
          const mapped = list.map(mapBackendGestureToSignGesture);
          setGestures(mapped);
        } else {
          setGestures(GESTURE_LIBRARY);
        }
        setError(null);
      } catch (err: any) {
        console.error("Failed to load backend gestures:", err);
        setError("Backend serverdan ma'lumotlarni yuklashda xatolik. Zaxira kutubxonadan foydalanilmoqda.");
        setGestures(GESTURE_LIBRARY);
      } finally {
        setLoading(false);
      }
    };
    fetchGestures();
  }, []);

  // Filter list based on Search, category selection, and alphabet filtering
  const filteredGestures = useMemo(() => {
    const filtered = gestures.filter(gesture => {
      // 1. Search Query
      const matchesSearch = gesture.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            gesture.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // 2. Category / Favorites filter
      let matchesCategory = true;
      if (selectedCategory === 'favorites') {
        matchesCategory = favorites.includes(gesture.id);
      } else {
        matchesCategory = selectedCategory === 'all' || gesture.category === selectedCategory;
      }
      
      // 3. Alphabet Letter
      let matchesLetter = true;
      if (selectedLetter !== 'Barcha') {
        // Handle Uzbek letter specific cases (like Sh, Ch, O', G')
        const titleLower = gesture.title.toLowerCase();
        const letterLower = selectedLetter.toLowerCase();
        
        if (letterLower === "sh" || letterLower === "ch") {
          matchesLetter = titleLower.startsWith(letterLower);
        } else if (letterLower === "o'" || letterLower === "g'") {
          matchesLetter = titleLower.startsWith("oʻ") || titleLower.startsWith("o'") || titleLower.startsWith("gʻ") || titleLower.startsWith("g'");
        } else {
          matchesLetter = titleLower.startsWith(letterLower) && 
                         !titleLower.startsWith("sh") && 
                         !titleLower.startsWith("ch");
        }
      }
      
      // 4. Status Filter
      let matchesStatus = true;
      if (statusFilter === 'with_video') matchesStatus = !!gesture.hasVideo;
      else if (statusFilter === 'no_video') matchesStatus = !gesture.hasVideo;
      else if (statusFilter === 'ai_ready') matchesStatus = !!gesture.aiTrained;
      else if (statusFilter === 'pdf') matchesStatus = gesture.source === 'pdf';
      
      // 5. Exclude alphabet gestures from dictionary
      const isDictionary = gesture.gestureType !== 'alphabet';

      return matchesSearch && matchesCategory && matchesLetter && matchesStatus && isDictionary;
    });

    // 5. Prioritize search results by video presence
    filtered.sort((a, b) => {
      if (a.hasVideo && !b.hasVideo) return -1;
      if (!a.hasVideo && b.hasVideo) return 1;
      return 0;
    });

    return filtered;
  }, [gestures, searchQuery, selectedCategory, selectedLetter, favorites, statusFilter]);


  // Search input auto-complete suggestions
  const searchSuggestions = useMemo(() => {
    if (!searchQuery) return [];
    return gestures
      .filter(g => g.title.toLowerCase().startsWith(searchQuery.toLowerCase()))
      .slice(0, 4);
  }, [gestures, searchQuery]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-fade-in pb-20 select-none">
      
      {/* 🚀 Sleek stats dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface border border-on-surface/10 p-5 flex flex-col justify-between">
          <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant/70">Jami so'zlar</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-serif italic text-on-surface">{gestures.length || GESTURE_LIBRARY.length}</span>
            <span className="text-[10px] font-sans text-primary-accent uppercase font-bold">faol</span>
          </div>
        </div>

        <div className="bg-surface border border-on-surface/10 p-5 flex flex-col justify-between">
          <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant/70">Video mavjud</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-serif italic text-green-500">{gestures.filter(g => g.hasVideo).length}</span>
            <span className="text-[10px] font-sans text-on-surface-variant uppercase">
              / {gestures.length} ta
            </span>
          </div>
        </div>

        <div className="bg-surface border border-on-surface/10 p-5 flex flex-col justify-between">
          <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant/70">Video yo'q (Kutilmoqda)</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-serif italic text-yellow-500">{gestures.filter(g => !g.hasVideo).length}</span>
            <span className="text-[10px] font-sans text-yellow-600 uppercase font-bold">pdf</span>
          </div>
        </div>

        <div className="bg-surface border border-on-surface/10 p-5 flex flex-col justify-between">
          <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant/70">AI Tayyor</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-serif italic text-blue-500">
              {gestures.filter(g => g.aiTrained).length}
            </span>
            <span className="text-[10px] font-sans text-blue-600 uppercase font-bold">
              o'qitilgan
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* TAB 1: Imo-Ishoralar Lug'ati (Default Library) */}
        <motion.div 
          key="all-tab"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          className="space-y-6"
        >
          {/* Search Header panel matching Screen 4 layout */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-on-surface/15 pb-6">
            <div>
              <h2 className="font-serif text-[42px] leading-tight italic tracking-tight text-on-surface">
                Imo-ishoralar Akademiyasi<span className="text-primary-accent italic">.</span>
              </h2>
              <p className="text-xs font-sans text-on-surface-variant max-w-lg mt-2 font-light">
                O'zbek imo-ishora tili milliy lug'atidagi (PDF) 500 dan ortiq ishoralarni oʻrganing va bilimingizni AI orqali tekshiring.
              </p>
            </div>

            {/* Search input container and autoplay toggle */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={toggleAutoplay}
                className={`h-12 px-4 border flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  isAutoplay 
                    ? 'bg-primary-accent/10 border-primary-accent/30 text-primary-accent' 
                    : 'bg-transparent border-on-surface/15 text-on-surface-variant'
                }`}
                title={isAutoplay ? "Avtomatik loop preview'larni to'xtatish" : "Loop preview'larni yoqish"}
              >
                {isAutoplay ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="font-sans text-[9px] font-extrabold uppercase tracking-widest">
                  {isAutoplay ? "Loops: Play" : "Loops: Pause"}
                </span>
              </button>

              <div className="relative flex-1 md:w-80 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70 w-4 h-4" />
                <input 
                  type="text"
                  className="w-full bg-surface border border-on-surface/15 text-on-surface rounded-none py-3 pl-11 pr-5 outline-none focus:border-on-surface transition-all placeholder:text-on-surface-variant/40 font-sans text-xs uppercase tracking-widest focus:ring-0"
                  placeholder="Ishorani qidirish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                
                {/* Search Autocomplete Suggestions */}
                {searchSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full bg-surface border border-on-surface/15 border-t-0 z-20 shadow-xl">
                    {searchSuggestions.map(g => (
                      <div
                        key={g.id}
                        onClick={() => {
                          setSelectedSign(g);
                          setSearchQuery('');
                        }}
                        className="px-4 py-2.5 text-xs text-on-surface hover:bg-on-surface/[0.04] cursor-pointer flex justify-between items-center"
                      >
                        <span>{g.title}</span>
                        <span className="text-[8px] font-sans text-on-surface-variant border border-on-surface/10 px-2 py-0.5 uppercase tracking-widest font-extrabold">{g.category}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Alphabet Scroll Strip (Alifbo boʻlimi) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-on-surface/[0.06] scrollbar-hide">
            <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant shrink-0 mr-2">Alifbo boʻyicha:</span>
            {alphabet.map(letter => (
              <button
                key={letter}
                onClick={() => setSelectedLetter(letter)}
                className={`px-3 py-1.5 font-sans text-[9px] font-bold transition-all cursor-pointer ${
                  selectedLetter === letter
                    ? 'bg-primary-accent text-white'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-on-surface/5'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>

          {/* Category Chips filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <SlidersHorizontal className="w-3.5 h-3.5 text-on-surface-variant/60 shrink-0 hidden sm:block mr-2" />
            {categories.map(chip => (
              <button
                id={`filter-category-${chip.id}`}
                key={chip.id}
                onClick={() => setSelectedCategory(chip.id)}
                className={`px-4 py-2 rounded-none font-sans text-[9px] font-extrabold uppercase tracking-widest transition-all cursor-pointer border text-center whitespace-nowrap active:scale-95 ${
                  selectedCategory === chip.id
                    ? 'bg-on-surface text-surface border-on-surface'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-on-surface/[0.03] border-on-surface/15'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Status Chips filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide mt-2">
            <span className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant shrink-0 mr-2">Holati:</span>
            {[
              { id: 'all', label: 'Hammasi' },
              { id: 'with_video', label: 'Faqat videoli' },
              { id: 'no_video', label: 'Faqat videosiz' },
              { id: 'ai_ready', label: 'AI tayyor' },
              { id: 'pdf', label: 'PDF lug\'at' },
            ].map(chip => (
              <button
                key={chip.id}
                onClick={() => setStatusFilter(chip.id as any)}
                className={`px-3 py-1.5 rounded-full font-sans text-[9px] font-bold uppercase tracking-widest transition-all cursor-pointer border text-center whitespace-nowrap active:scale-95 ${
                  statusFilter === chip.id
                    ? 'bg-primary-accent text-white border-primary-accent'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-on-surface/[0.05] border-transparent'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 text-[10px] p-3 text-center uppercase tracking-widest font-mono font-bold select-none">
              ⚠️ {error}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 border border-on-surface/10 bg-surface-dim rounded-none">
              <Loader2 className="w-8 h-8 text-primary-accent animate-spin mb-3" />
              <p className="font-serif italic text-base text-on-surface">Ishoralar Yuklanmoqda...</p>
              <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant/60 mt-1">
                Neyron imo-ishoralar ma'lumotlar bazasi tahlil qilinmoqda.
              </p>
            </div>
          ) : (
            <>
              {/* Bento Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-4">
                {filteredGestures.map((gesture) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    key={gesture.id}
                    className="bg-surface rounded-none overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-on-surface/10 relative flex flex-col justify-between"
                  >
                    {/* Top illustrative visual wrapper: Animated Silent Video Loop */}
                    <div 
                      className={`aspect-video relative overflow-hidden bg-surface-dim border-b border-on-surface/[0.06] cursor-pointer group/image ${!gesture.hasVideo ? 'grayscale opacity-75' : ''}`}
                      onClick={() => setSelectedSign(gesture)}
                      title={`${gesture.title} ishorasini ko'rish`}
                    >
                      {gesture.hasVideo && gesture.videoUrl ? (
                        <video 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                          src={gesture.videoUrl}
                          key={gesture.id}
                          autoPlay={isAutoplay}
                          loop={isAutoplay}
                          muted
                          playsInline
                          preload="metadata"
                          onMouseOver={e => !isAutoplay && e.currentTarget.play()}
                          onMouseOut={e => {
                             if (!isAutoplay) {
                                e.currentTarget.pause();
                                e.currentTarget.currentTime = 0;
                             }
                          }}
                        />
                      ) : (
                        <img 
                          className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-all duration-700 blur-[2px]"
                          src={gesture.imagePlaceholder} 
                          alt={gesture.title}
                        />
                      )}
                      
                      {/* Play icon overlay on hover (only if it has video) */}
                      {gesture.hasVideo && (
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                          <PlayCircle className="w-12 h-12 text-primary-accent drop-shadow-md" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent pointer-events-none" />

                      {/* Top badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                        {gesture.hasVideo ? (
                          <div className="flex items-center gap-1 bg-surface-bright/95 backdrop-blur-md px-2.5 py-1 rounded-none border border-green-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            <span className="text-[9px] text-green-500 font-sans font-extrabold uppercase tracking-wider leading-none">Video mavjud</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 bg-surface-bright/95 backdrop-blur-md px-2.5 py-1 rounded-none border border-yellow-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                            <span className="text-[9px] text-yellow-500 font-sans font-extrabold uppercase tracking-wider leading-none">Video kutilmoqda</span>
                          </div>
                        )}
                        {gesture.aiTrained && (
                          <div className="flex items-center gap-1 bg-surface-bright/95 backdrop-blur-md px-2.5 py-1 rounded-none border border-blue-500/20 mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <span className="text-[9px] text-blue-500 font-sans font-extrabold uppercase tracking-wider leading-none">AI O'qitilgan</span>
                          </div>
                        )}
                      </div>
                      {/* Star/Favorites button */}
                      <button
                        onClick={(e) => toggleFavorite(gesture.id, e)}
                        className="absolute top-3 right-3 p-1.5 bg-surface/90 hover:bg-surface border border-on-surface/10 cursor-pointer shadow-sm transition-all"
                      >
                        <Star 
                          className={`w-3.5 h-3.5 ${
                            favorites.includes(gesture.id) ? 'fill-yellow-500 text-yellow-600' : 'text-on-surface-variant'
                          }`} 
                        />
                      </button>
                    </div>

                    {/* Content Details */}
                    <div className="p-5 space-y-4 flex-grow flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-serif italic text-base text-on-surface group-hover:text-primary-accent transition-colors leading-tight">
                            {gesture.title}
                          </h3>
                          <span className="text-[8px] font-sans text-on-surface-variant border border-on-surface/10 px-2.5 py-0.5 rounded-none select-none uppercase tracking-widest font-bold bg-surface-dim shrink-0">
                            {gesture.category}
                          </span>
                        </div>
                        <p className="text-[11px] font-sans text-on-surface-variant leading-relaxed font-light line-clamp-2">
                          {gesture.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <button 
                          id={`library-play-btn-${gesture.id}`}
                          onClick={() => setSelectedSign(gesture)}
                          className="flex-grow h-10 flex items-center justify-center gap-2 py-2 bg-transparent hover:bg-on-surface hover:text-surface text-on-surface border border-on-surface/20 hover:border-on-surface font-sans font-bold text-[9px] uppercase tracking-[0.2em] rounded-none transition-all cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>BATAFSIL KOʻRISH</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {filteredGestures.length === 0 && (
                <div className="text-center py-20 border border-on-surface/10 bg-surface-dim rounded-none">
                  <Info className="w-8 h-8 text-on-surface-variant/40 mx-auto mb-3" />
                  <p className="font-serif italic text-base text-on-surface">Hech qanday imo-ishora topilmadi</p>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant/60 mt-1">Sinf yoki qidiruv soʻrovini tozalab, qayta urinib koʻring.</p>
                  <button 
                    id="library-reset-search-btn"
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedLetter('Barcha'); }}
                    className="mt-6 px-5 py-2.5 bg-on-surface text-surface hover:bg-transparent hover:text-on-surface border border-on-surface uppercase tracking-widest text-[9px] font-bold rounded-none cursor-pointer"
                  >
                    Filtrlarni tozalash
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* DETAILED GESTURE DICTIONARY PREVIEW MODAL */}
      <AnimatePresence>
        {selectedSign && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/65 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-surface border border-on-surface/15 rounded-none overflow-hidden shadow-2xl"
            >
              {/* Video Player or Image Frame Visualizer header */}
              <div className="aspect-video w-full bg-surface-dim relative border-b border-on-surface/10">
                {selectedSign.videoUrl ? (
                  <video 
                    className="w-full h-full object-cover"
                    src={selectedSign.videoUrl}
                    autoPlay
                    loop
                    controls
                    playsInline
                  />
                ) : (
                  <>
                    <img 
                      className="w-full h-full object-cover opacity-60"
                      src={selectedSign.imagePlaceholder} 
                      alt={selectedSign.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent pointer-events-none" />
                  </>
                )}

                {/* Close Button element */}
                <button 
                  id="library-modal-close-btn"
                  onClick={() => setSelectedSign(null)}
                  className="absolute top-4 right-4 p-2 bg-on-surface text-surface border border-on-surface hover:bg-transparent hover:text-on-surface transition-colors cursor-pointer rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Star Favorites toggle inside modal */}
                <button
                  onClick={() => toggleFavorite(selectedSign.id)}
                  className="absolute top-4 left-4 p-2 bg-surface/90 border border-on-surface/15 hover:bg-surface cursor-pointer rounded-full"
                  title={favorites.includes(selectedSign.id) ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish"}
                >
                  <Star 
                    className={`w-4 h-4 ${
                      favorites.includes(selectedSign.id) ? 'fill-yellow-500 text-yellow-600' : 'text-on-surface-variant'
                    }`} 
                  />
                </button>

                {/* Meta details overlay */}
                <div className="absolute bottom-4 left-6">
                  <span className="text-[9px] font-sans font-bold bg-primary-accent text-white px-2.5 py-1 rounded-none uppercase tracking-widest mb-2 inline-block">
                    {selectedSign.category}
                  </span>
                  <h3 className="font-serif italic text-3xl text-on-surface">
                    {selectedSign.title}
                  </h3>
                </div>
              </div>

              {/* Detailed Text Description body (PDF dictionary parsed columns) */}
              <div className="p-6 space-y-5">
                <div className="flex justify-between items-center text-[9px] font-sans font-bold uppercase tracking-wider text-on-surface bg-surface-dim p-3 rounded-none border border-on-surface/10">
                  <span>Qiyinchilik: <strong className="text-primary-accent">{selectedSign.level === 'Beginner' ? 'Boshlangʻich' : 'Oʻrtacha'}</strong></span>
                  <span>Oʻrganilgan: <strong className={learnedGestures.includes(selectedSign.id) ? 'text-green-600' : 'text-on-surface-variant'}>{learnedGestures.includes(selectedSign.id) ? 'HA (Check)' : 'Yoʻq'}</strong></span>
                  <span>Tizim: <strong>{selectedSign.isVerified ? 'AI Sertifikatlangan Model' : 'Standart'}</strong></span>
                </div>

                <div className="space-y-4">
                  {/* Harakat tavsifi (Motion Coordinates Description) */}
                  <div className="space-y-1.5">
                    <h4 className="text-[9px] font-sans font-extrabold text-primary-accent tracking-widest uppercase leading-none">📖 Harakatlar va ishlash uslubi (PDF)</h4>
                    <p className="text-xs font-sans text-on-surface-variant font-light leading-relaxed select-text">
                      {selectedSign.description}
                    </p>
                  </div>

                  {/* Misol gap (Example Uzbek Sentence) */}
                  {selectedSign.exampleSentence && (
                    <div className="space-y-1.5 border-t border-on-surface/[0.05] pt-3">
                      <h4 className="text-[9px] font-sans font-extrabold text-primary-accent tracking-widest uppercase leading-none">✍️ Misol Gap (PDF)</h4>
                      <p className="text-xs font-serif italic text-on-surface leading-relaxed select-text">
                        "{selectedSign.exampleSentence}"
                      </p>
                    </div>
                  )}

                  {/* Sinonimlar (Synonyms list) */}
                  {selectedSign.motionDescription && (
                    <div className="space-y-1.5 border-t border-on-surface/[0.05] pt-3">
                      <h4 className="text-[9px] font-sans font-extrabold text-primary-accent tracking-widest uppercase leading-none">🔗 Sinonimlar & Izoh</h4>
                      <p className="text-xs font-sans text-on-surface-variant font-light select-text">
                        {selectedSign.motionDescription}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 pt-4 border-t border-on-surface/10">
                  <button 
                    id="library-modal-learned-check-btn"
                    onClick={() => {
                      toggleLearned(selectedSign.id);
                    }}
                    className={`flex-1 py-3 uppercase tracking-widest font-extrabold text-[9px] transition-all cursor-pointer border flex items-center justify-center gap-2 ${
                      learnedGestures.includes(selectedSign.id)
                        ? 'bg-green-600/10 text-green-600 border-green-600/35 hover:bg-green-600/20'
                        : 'bg-transparent text-on-surface border-on-surface/25 hover:bg-on-surface/5'
                    }`}
                  >
                    {learnedGestures.includes(selectedSign.id) ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>{learnedGestures.includes(selectedSign.id) ? "O'rganildi (Check)" : "O'rganilgan deb belgilash"}</span>
                  </button>
                  
                  {onTriggerInTranslator && onNavigate && (
                    <button 
                      id="library-modal-inject-simulation-btn"
                      onClick={() => {
                        onTriggerInTranslator(selectedSign.id);
                        setSelectedSign(null);
                        onNavigate('translator');
                      }}
                      className="flex-1 py-3 bg-on-surface text-surface hover:bg-transparent hover:text-on-surface border border-on-surface rounded-none uppercase tracking-widest font-bold text-[9px] transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Studio darchasiga yuklash</span>
                    </button>
                  )}
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
