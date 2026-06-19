import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Languages, BookOpen, Settings, Info, Activity, Bell, 
  HelpCircle, Sparkles, LogIn, ChevronRight, CheckCircle2, User 
} from 'lucide-react';

import { DeviceSettings } from './types';
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import TranslatorView from './components/TranslatorView';
import LibraryView from './components/LibraryView';
import AlphabetView from './components/AlphabetView';
import LearningView from './components/LearningView';
import SettingsView from './components/SettingsView';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState<string>('home');
  
  // Real-time system timer clock
  const [timeStr, setTimeStr] = useState('');

  // Floating notifications banner trigger
  const [showNotification, setShowNotification] = useState(true);

  // App settings state
  const [settings, setSettings] = useState<DeviceSettings>({
    camera: 'webcam_builtin',
    microphone: 'mic_builtin',
    highContrast: false,
    screenReader: false,
    textSize: 100,
    theme: 'dark'
  });

  // Reference index state to pass custom trigger from Library into Translator easily
  const [preSelectedGestureId, setPreSelectedGestureId] = useState<string | null>(null);

  // Update specific setting values
  const handleUpdateSettings = (updates: Partial<DeviceSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  // Dynamic Clock Tick
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setTimeStr(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Bridge trigger when selecting a gesture in Library to translate it instantly
  const handleTriggerInTranslator = (gestureId: string) => {
    setPreSelectedGestureId(gestureId);
    setCurrentView('translator');

    // Simulate preloader event
    setTimeout(() => {
      const buttonEl = document.getElementById(`trigger-gesture-${gestureId}`);
      if (buttonEl) {
        buttonEl.click();
      }
    }, 120);
  };

  return (
    <div className={`min-h-screen bg-surface-container-lowest text-on-surface font-sans antialiased selection:bg-blue-600/30 selection:text-white pb-20 md:pb-0 ${
      settings.highContrast ? 'contrast-125' : ''
    }`}>
      
      {/* Desktop Main Sidebar routing - Left Part */}
      <Sidebar 
        currentView={currentView} 
        onNavigate={(view) => setCurrentView(view)} 
        onNewTranslation={() => handleTriggerInTranslator('help')}
      />

      {/* Main Workspace Frame container - Right Part */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        
        {/* Top Header bar with status and clock */}
        <header className="h-16 border-b border-white/[0.04] bg-surface-container/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 select-none">
          <div className="flex items-center gap-3">
            {/* Live Systems Active pill */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/15 font-mono text-[10px] uppercase font-bold text-secondary-accent">
               <span className="w-1.5 h-1.5 rounded-full bg-secondary-accent animate-ping" />
               <span>Barcha tizimlar faol</span>
            </div>

            {/* Simulated Live Link trigger banner */}
            <span className="hidden lg:inline-flex items-center gap-1 text-xs font-mono text-on-surface-variant font-medium">
              • SignAI Neyron Tizimi v4.2 (Roʻyxatdan oʻtishsiz)
            </span>
          </div>

          <div className="flex items-center gap-6">
            {/* Real-time Clock element */}
            <div className="font-mono text-xs text-on-surface-variant font-medium bg-surface-container-high px-3 py-1.5 rounded-lg border border-white/5">
              UTC: {timeStr || '12:00:00 PM'}
            </div>

            {/* Bell Notification badge icon */}
            <div className="relative">
              <button 
                id="header-notification-bell"
                onClick={() => setShowNotification(!showNotification)}
                className="p-2 bg-surface-container-high hover:bg-surface-container-highest rounded-xl text-on-surface-variant hover:text-white transition-colors cursor-pointer border border-white/5 relative"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
              </button>
            </div>

            {/* Profile Avatar identifier */}
            <div className="flex items-center gap-2 px-5 py-2">
              <div className="w-6 h-6 rounded-full bg-surface-dim border border-on-surface/20 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-on-surface-variant" />
              </div>
              <div className="flex flex-col text-left">
                <p className="font-sans text-[10px] font-bold text-white uppercase tracking-widest leading-none">Mehmon</p>
                <p className="font-sans text-[8px] text-white/50 tracking-wider mt-1 uppercase">Tarjima uchun tayyor</p>
              </div>
            </div>
          </div>
        </header>

        {/* Global Floating alert Notification strip */}
        <AnimatePresence>
          {showNotification && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-gradient-to-r from-blue-700/15 to-green-700/10 border-b border-blue-500/15"
            >
              <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs font-sans text-on-surface font-medium leading-relaxed">
                  <Sparkles className="w-4 h-4 text-primary-accent shrink-0 animate-pulse" />
                  <span>
                    <strong>Tizim imkoniyati:</strong> Tarjimani sinash uchun veb-kamera ostidagi <strong>"Demo tugmalari"dan</strong> foydalaning va interaktiv neyron to'r nuqtalarining imo-ishoralarni qanday aniqlashini real vaqtda kuzating!
                  </span>
                </div>
                <button 
                  id="dismiss-notif-btn"
                  onClick={() => setShowNotification(false)}
                  className="font-mono text-[10px] text-primary-accent hover:text-white font-bold tracking-wider uppercase bg-white/5 px-2.5 py-1 rounded-md border border-white/10 cursor-pointer active:scale-95 transition-colors shrink-0"
                >
                  Tushundim
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rendered View Component Panel routing with motion cross-fades */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {currentView === 'home' && (
                <HomeView 
                  onNavigate={(view) => setCurrentView(view)} 
                  highContrast={settings.highContrast}
                />
              )}
              
              {currentView === 'translator' && (
                <TranslatorView 
                  highContrast={settings.highContrast}
                  textSize={settings.textSize}
                  cameraSelected={settings.camera}
                  micSelected={settings.microphone}
                  preSelectedGestureId={preSelectedGestureId}
                  onClearPreSelected={() => setPreSelectedGestureId(null)}
                />
              )}
              
              {currentView === 'library' && (
                <LibraryView 
                  initialTab="all"
                  onTriggerInTranslator={handleTriggerInTranslator}
                  onNavigate={(view) => setCurrentView(view)} 
                />
              )}
              
              {currentView === 'learning' && (
                <LearningView 
                  onNavigate={(view) => setCurrentView(view)} 
                />
              )}
              
              {currentView === 'alphabet' && (
                <AlphabetView 
                  onNavigate={(view) => setCurrentView(view)} 
                />
              )}
              
              {currentView === 'settings' && (
                <SettingsView 
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Unified Bottom Info status line footer */}
        <footer className="py-6 border-t border-white/[0.03] px-8 text-center text-xs text-on-surface-variant font-sans select-none flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#070d1a]/50 mt-auto">
          <p>© 2026 SignAI Inc. Imo-ishoralar Standartlari Assotsiatsiyasi v4 muvofiqligi asosida ishlab chiqilgan.</p>
          <div className="flex items-center gap-4 font-mono text-[10px] text-on-surface-variant">
            <span className="hover:text-white transition-colors cursor-pointer">Maxfiylik Siyosati</span>
            <span>•</span>
            <span className="hover:text-white transition-colors cursor-pointer">Qurilma Diagnostikasi</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
