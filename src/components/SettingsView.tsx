import { useState } from 'react';
import { Camera, Mic, Accessibility, ShieldCheck, Heart, Info, RefreshCw, Volume2, HelpCircle, Save } from 'lucide-react';
import { DeviceSettings } from '../types';

interface SettingsViewProps {
  settings: DeviceSettings;
  onUpdateSettings: (updates: Partial<DeviceSettings>) => void;
}

export default function SettingsView({ settings, onUpdateSettings }: SettingsViewProps) {
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Simulated Hardware dropdown options
  const cameras = [
    { id: 'webcam_builtin', name: 'Asosiy Kamera (Ichki)' },
    { id: 'webcam_usb', name: 'USB/Tashqi Kamera' }
  ];

  const microphones = [
    { id: 'mic_builtin', name: 'Asosiy Mikrofon (Ichki)' },
    { id: 'mic_usb', name: 'USB/Tashqi Mikrofon' }
  ];

  const textSizes = [
    { value: 80, label: 'Kichik (80%)' },
    { value: 100, label: 'Asosiy (100%)' },
    { value: 120, label: 'Katta (120%)' },
    { value: 150, label: 'Juda Katta (150%)' }
  ];

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      
      {/* Title */}
      <div className="border-b border-on-surface/15 pb-8">
        <h2 className="font-serif text-[42px] leading-tight italic tracking-tight text-on-surface">
          Tizim Sozlamalari<span className="text-primary-accent italic">.</span>
        </h2>
        <p className="text-xs font-sans text-on-surface-variant max-w-lg mt-2 font-light">
          Kamerani boshqarish, maxsus qulaylik parametrlari, matn oʻlchami va ovozli sintezator sozlamalari.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* 1. Hardware default selection panel Column */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Card 1: Core Inputs */}
          <div className="bg-surface p-6 sm:p-8 rounded-none border border-on-surface/10 space-y-6">
            <div className="flex items-center gap-3 border-b border-on-surface/10 pb-4">
              <Camera className="w-4 h-4 text-primary-accent" />
              <h3 className="font-serif italic text-lg text-on-surface">Qurilma ulagichlari</h3>
            </div>

            {/* Camera Select list dropdown */}
            <div className="space-y-2">
              <label className="text-[9px] font-sans font-bold text-on-surface-variant tracking-widest uppercase leading-none">Asosiy veb-kamera</label>
              <select 
                id="select-hardware-camera"
                value={settings.camera}
                onChange={(e) => onUpdateSettings({ camera: e.target.value })}
                className="w-full h-11 bg-surface border border-on-surface/15 text-xs font-sans text-on-surface rounded-none px-4 outline-none focus:ring-0 focus:border-on-surface font-semibold cursor-pointer"
              >
                {cameras.map(cam => (
                  <option key={cam.id} value={cam.id}>{cam.name}</option>
                ))}
              </select>
            </div>

            {/* Mic Select list dropdown */}
            <div className="space-y-2">
              <label className="text-[9px] font-sans font-bold text-on-surface-variant tracking-widest uppercase leading-none">Asosiy mikrofon manbai</label>
              <select 
                id="select-hardware-microphone"
                value={settings.microphone}
                onChange={(e) => onUpdateSettings({ microphone: e.target.value })}
                className="w-full h-11 bg-surface border border-on-surface/15 text-xs font-sans text-on-surface rounded-none px-4 outline-none focus:ring-0 focus:border-on-surface font-semibold cursor-pointer"
              >
                {microphones.map(mic => (
                  <option key={mic.id} value={mic.id}>{mic.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card 2: Interactive Accessibility triggers */}
          <div className="bg-surface p-6 sm:p-8 rounded-none border border-on-surface/10 space-y-6">
            <div className="flex items-center gap-3 border-b border-on-surface/10 pb-4">
              <Accessibility className="w-4 h-4 text-primary-accent" />
              <h3 className="font-serif italic text-lg text-on-surface">Qulaylik va dizayn tahrirlari</h3>
            </div>

            {/* Sizing scale range selector */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-sans font-bold text-on-surface-variant tracking-widest uppercase leading-none">Tarjima matnining oʻlchami</label>
                <span className="text-[10px] font-sans font-extrabold text-primary-accent">{settings.textSize}%</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {textSizes.map((size) => (
                  <button
                    id={`setting-textsize-${size.value}`}
                    key={size.value}
                    onClick={() => onUpdateSettings({ textSize: size.value })}
                    className={`p-2.5 rounded-none text-[9px] uppercase tracking-widest font-bold border text-center font-sans cursor-pointer transition-all active:scale-95 ${
                      settings.textSize === size.value
                        ? 'bg-on-surface text-surface border-on-surface'
                        : 'bg-transparent text-on-surface hover:bg-on-surface/[0.03] border-on-surface/15'
                    }`}
                  >
                    {size.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-2">
              {/* Toggle High Contrast Mode */}
              <div className="flex items-center justify-between p-4 rounded-none bg-surface-dim border border-on-surface/10">
                <div className="space-y-0.5">
                  <h4 className="font-serif italic text-sm text-on-surface">Yuqori kontrastli UI mavzusi</h4>
                  <p className="text-xs font-sans text-on-surface-variant font-light">Matn va ranglarning oʻqilish koeffitsientini oshirish</p>
                </div>
                <button 
                  id="setting-toggle-highcontrast"
                  onClick={() => onUpdateSettings({ highContrast: !settings.highContrast })}
                  className={`px-4 py-2 rounded-none border text-[9px] font-sans font-extrabold uppercase tracking-widest cursor-pointer transition-all active:scale-95 ${
                    settings.highContrast
                      ? 'bg-on-surface text-surface border-on-surface'
                      : 'bg-transparent text-on-surface-variant border-on-surface/15'
                  }`}
                >
                  {settings.highContrast ? 'FAOL' : 'OʻCHIRILGAN'}
                </button>
              </div>

              {/* Toggle Screen Reader Screen narrator voice output */}
              <div className="flex items-center justify-between p-4 rounded-none bg-surface-dim border border-on-surface/10">
                <div className="space-y-0.5">
                  <h4 className="font-serif italic text-sm text-on-surface">Ovozli oʻqish xizmati</h4>
                  <p className="text-xs font-sans text-on-surface-variant font-light">Aniqlangan imo-ishoralar matnini ovoz orqali eshittirish</p>
                </div>
                <button 
                  id="setting-toggle-screenreader"
                  onClick={() => onUpdateSettings({ screenReader: !settings.screenReader })}
                  className={`px-4 py-2 rounded-none border text-[9px] font-sans font-extrabold uppercase tracking-widest cursor-pointer transition-all active:scale-95 ${
                    settings.screenReader
                      ? 'bg-on-surface text-surface border-on-surface'
                      : 'bg-transparent text-on-surface-variant border-on-surface/15'
                  }`}
                >
                  {settings.screenReader ? 'FAOL' : 'OʻCHIRILGAN'}
                </button>
              </div>
            </div>
          </div>

          {/* Action button triggers for simulation save */}
          <div className="flex gap-4">
            <button 
              id="settings-save-btn"
              onClick={handleSave}
              className="flex-grow py-3 bg-on-surface hover:bg-transparent hover:text-on-surface text-surface border border-on-surface font-sans font-bold text-[10px] uppercase tracking-[0.2em] rounded-none cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Sozlamalarni Saqlash</span>
            </button>
            
            <button 
              id="settings-reset-defaults-btn"
              onClick={() => {
                onUpdateSettings({
                  camera: 'webcam_builtin',
                  microphone: 'mic_builtin',
                  highContrast: false,
                  screenReader: false,
                  textSize: 100,
                  theme: 'dark'
                });
                handleSave();
              }}
              className="px-6 py-3 bg-transparent hover:bg-on-surface/5 border border-on-surface/25 text-on-surface-variant hover:text-on-surface font-sans font-bold text-[10px] uppercase tracking-[0.2em] rounded-none cursor-pointer transition-colors"
            >
              Asliga qaytarish
            </button>
          </div>

          {saveSuccess && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-700 text-[10px] font-sans font-semibold tracking-wider uppercase rounded-none animate-fade-in text-center">
              ✔ Sozlamalar muvaffaqiyatli saqlandi! Tizim modullari muvaffaqiyatli yangilandi.
            </div>
          )}
        </div>

        {/* 2. Side About metadata content column */}
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-none border border-on-surface/10 space-y-4">
            <h4 className="font-sans text-[9px] font-bold text-primary-accent tracking-widest uppercase">Loyixa Ma'lumotlari</h4>
            
            <div className="space-y-3 font-sans text-xs text-on-surface-variant font-light">
              <div className="flex justify-between border-b border-on-surface/[0.08] pb-2">
                <span>Versiya</span>
                <span className="font-semibold text-on-surface">1.0.0 (MVP)</span>
              </div>
              <div className="flex justify-between border-b border-on-surface/[0.08] pb-2">
                <span>Loyiha Maqsadi</span>
                <span className="font-semibold text-on-surface text-right w-1/2">O'zbek imo-ishora tilini o'rganish va tarjima qilish</span>
              </div>
            </div>

            <div className="bg-surface-dim p-4 rounded-none border border-on-surface/10 flex gap-2.5 items-start mt-4">
              <ShieldCheck className="w-4 h-4 text-on-surface/60 shrink-0 mt-0.5" />
              <p className="text-[10px] text-on-surface-variant leading-relaxed font-sans font-light select-none">
                <strong>Maxfiylik siyosati:</strong> Ushbu ilova toʻliq mahalliy darajada ishlaydi. Kamerani sozlash va tarjimalarni aniqlash qurilmaning oʻzida xavfsiz amalga oshiriladi, shaxsiy maʼlumotlar serverlarga yuborilmaydi.
              </p>
            </div>
          </div>

          <div className="border border-on-surface/10 bg-surface-dim p-6 rounded-none space-y-4 text-center">
            <Heart className="w-6 h-6 text-primary-accent mx-auto fill-current" />
            <h4 className="font-serif italic text-base text-on-surface">IshoraAI haqida</h4>
            <p className="text-xs font-sans text-on-surface-variant leading-relaxed font-light">
              Ushbu platforma kar va eshitishda nuqsoni bor insonlar bilan muloqotni yengillashtirish maqsadida yaratilgan.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
