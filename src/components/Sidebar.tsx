import { Home, Languages, BookOpen, Settings, Info, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onNewTranslation?: () => void;
}

export default function Sidebar({ currentView, onNavigate, onNewTranslation }: SidebarProps) {
  const menuItems = [
    { id: 'home', label: 'Asosiy', icon: Home },
    { id: 'translator', label: 'Tarjimon', icon: Languages },
    { id: 'library', label: "Lug'at", icon: BookOpen },
    { id: 'alphabet', label: 'Alifbo', icon: BookOpen },
    { id: 'learning', label: "O'rganish", icon: BookOpen },
    { id: 'settings', label: 'Sozlamalar', icon: Settings }
  ] as const;

  return (
    <>
      {/* Side Navigation Bar (Desktop) */}
      <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-surface-container flex-col py-8 border-r border-on-surface/10 z-40">
        <div className="px-6 mb-12">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => onNavigate('home')}
          >
            <h1 className="font-serif text-3xl italic tracking-tight text-on-surface">
              SignAI<span className="text-primary-accent italic">.</span>
            </h1>
          </motion.div>
          <p className="font-mono text-[9px] text-on-surface-variant tracking-[0.2em] uppercase opacity-75 mt-1">
            Studio Tarjimasi
          </p>
        </div>

        <nav className="flex-grow px-0">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <li key={item.id}>
                  <button
                    id={`sidebar-nav-${item.id}`}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-4 py-3.5 px-6 transition-all duration-150 group font-sans font-bold text-[10px] uppercase tracking-[0.2em] text-left cursor-pointer border-l-2 ${
                      isActive
                        ? 'bg-on-surface text-surface border-primary-accent'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-on-surface/[0.03] border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 transition-transform duration-200 ${
                      isActive ? 'text-primary-accent' : 'text-on-surface-variant group-hover:text-on-surface'
                    }`} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Create New Translation quick button at the bottom of sidebar */}
        {onNewTranslation && (
          <div className="px-5 mt-auto">
            <button
              id="sidebar-new-translation-btn"
              onClick={onNewTranslation}
              className="w-full bg-primary-accent hover:bg-on-surface text-white italic py-3 px-4 rounded-none flex items-center justify-center gap-2 transition-all cursor-pointer text-xs border border-primary-accent hover:border-on-surface"
            >
              <PlusCircle className="w-4 h-4 text-white/90" />
              <span className="font-serif italic text-xs tracking-wide">Tarjimani boshlash</span>
            </button>
          </div>
        )}
      </aside>

      {/* Footer Navigation Bar (Mobile Only) */}
      <footer className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container/95 backdrop-blur-md border-t border-on-surface/10 py-2.5 flex justify-around items-center z-50">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              id={`mobile-nav-${item.id}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-none transition-colors cursor-pointer ${
                isActive ? 'text-primary-accent' : 'text-on-surface-variant'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-sans font-bold tracking-[0.1em] uppercase">
                {item.label}
              </span>
            </button>
          );
        })}
      </footer>
    </>
  );
}
