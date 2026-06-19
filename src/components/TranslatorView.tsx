import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Video, Mic, MicOff, Volume2, VolumeX, Copy, Check, Info, Trash2, 
  Play, Send, CheckCircle2, ChevronRight, HelpCircle, Loader2, Sparkles, Languages, MessageSquare
} from 'lucide-react';
import { GestureHistoryItem, SignGesture } from '../types';
import { GESTURE_LIBRARY, INITIAL_HISTORY } from '../data';

interface TranslatorViewProps {
  highContrast: boolean;
  textSize: number;
  cameraSelected: string;
  micSelected: string;
  preSelectedGestureId?: string | null;
  onClearPreSelected?: () => void;
}

export const GESTURE_OVERLAYS = [
  { text: "Salomlashish / Salom", code: "hello", confidence: 0.98 },
  { text: "Minnatdorchilik / Rahmat", code: "thank_you", confidence: 0.99 },
  { text: "Shifokor / Sog'liqni saqlash", code: "doctor", confidence: 0.95 },
  { text: "Yordam so'rash / Ko'mak", code: "help", confidence: 0.96 },
  { text: "Hamkasb / Do'st", code: "friend", confidence: 0.94 },
  { text: "Qarindoshlar / Oila", code: "family", confidence: 0.97 },
  { text: "Favqulodda vaziyat", code: "emergency", confidence: 0.95 }
];

// High-tech skeletal hand representation for Fingerspelling fallbacks
const FingerspellingHandIllustration = ({ letter }: { letter: string }) => {
  const l = letter.toUpperCase();
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-surface-dim select-none">
      {/* Sonar and futuristic radar grid overlays */}
      <div className="absolute w-40 h-40 border border-primary-accent/15 rounded-full animate-ping opacity-10" />
      <div className="absolute w-48 h-48 border border-on-surface/5 rounded-full" />
      <div className="absolute w-36 h-36 border border-on-surface/5 border-dashed rounded-full" />
      
      {/* High-tech vector hand representation */}
      <div className="z-10 relative mt-[-20px] filter drop-shadow-[0_0_12px_rgba(197,108,57,0.4)]">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="none" className="text-primary-accent">
          {/* Wrist Base */}
          <path d="M42 90 L58 90 L55 78 L45 78 Z" fill="rgba(197, 108, 57, 0.15)" stroke="currentColor" strokeWidth="1.5" />
          
          {/* Palm Grid */}
          <path d="M35 78 L65 78 L67 55 L33 55 Z" fill="rgba(255, 255, 255, 0.05)" stroke="currentColor" strokeWidth="1.8" />
          
          {/* Joints Radar Crosshair */}
          <circle cx="50" cy="65" r="2" fill="#ffffff" />
          <line x1="45" y1="65" x2="55" y2="65" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="0.8" />
          <line x1="50" y1="60" x2="50" y2="70" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="0.8" />

          {/* Dynamic fingers based on letters */}
          {['A', 'S', 'T', 'O', 'E', 'M', 'N'].includes(l) ? (
            // Closed Fist posture
            <>
              <circle cx="37" cy="51" r="2.5" fill="currentColor" />
              <circle cx="45" cy="49" r="2.5" fill="currentColor" />
              <circle cx="54" cy="49" r="2.5" fill="currentColor" />
              <circle cx="62" cy="51" r="2.5" fill="currentColor" />
              {/* Thumb locked over index */}
              <path d="M32 65 L48 61 L45 54" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : ['B', 'P', 'L', 'F', 'H', 'C'].includes(l) ? (
            // Open extended hand posture
            <>
              {/* Thumb */}
              <path d="M32 65 L22 61 L20 52" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              {/* Four long fingers */}
              <path d="M36 55 L36 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M45 55 L45 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M54 55 L54 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M62 55 L62 25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            // Pointing index / default (D, G, I, J, K, Q, R, U, V, W, X, Y, Z)
            <>
              {/* Thumb folded */}
              <path d="M32 65 L26 61 L29 55" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              {/* Index finger pointing high */}
              <path d="M36 55 L36 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              {/* Other fingers folded down */}
              <circle cx="45" cy="49" r="2.5" fill="currentColor" />
              <circle cx="54" cy="49" r="2.5" fill="currentColor" />
              <circle cx="62" cy="51" r="2.5" fill="currentColor" />
            </>
          )}
        </svg>
      </div>
      
      {/* Neon Letter tag */}
      <div className="absolute bottom-6 flex flex-col items-center gap-1">
        <span className="text-sm font-sans text-on-surface-variant font-medium uppercase tracking-widest">
          Harflab ko'rsatish
        </span>
        <span className="text-4xl font-mono font-black text-on-surface bg-surface border border-on-surface/10 px-6 py-2 shadow-md tracking-wider">
          {l}
        </span>
      </div>
    </div>
  );
};

/** Small helper: gesture selector + record button for template recording panel */
function GestureRecordSelector({
  onRecord, disabled, apiUrl,
}: { onRecord: (id: number, word: string) => void; disabled: boolean; apiUrl: string }) {
  const [gestures, setGestures] = React.useState<{ id: number; word: string }[]>([]);
  const [selected, setSelected] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    fetch(`${apiUrl}gestures/?language=uz`)
      .then(r => r.json())
      .then(data => {
        const list = (Array.isArray(data) ? data : data.results || [])
          .filter((g: any) => g.video_url || g.video)
          .map((g: any) => ({ id: g.id, word: g.word }))
          .slice(0, 100);
        setGestures(list);
        if (list.length > 0) setSelected(`${list[0].id}|${list[0].word}`);
      })
      .catch(() => {});
  }, [apiUrl]);

  const handleRecord = () => {
    if (!selected) return;
    const [idStr, word] = selected.split('|');
    onRecord(parseInt(idStr), word);
  };

  return (
    <div className="flex gap-2">
      <select
        value={selected}
        onChange={e => setSelected(e.target.value)}
        disabled={disabled}
        className="flex-1 text-[9px] font-mono bg-surface border border-on-surface/20 text-on-surface px-2 py-1.5 truncate"
      >
        {gestures.map(g => (
          <option key={g.id} value={`${g.id}|${g.word}`}>{g.word}</option>
        ))}
      </select>
      <button
        onClick={handleRecord}
        disabled={disabled || !selected}
        className="text-[9px] font-mono font-bold uppercase tracking-widest px-3 py-1.5 bg-primary-accent text-white disabled:opacity-40 hover:bg-primary-accent/80 transition"
      >
        {disabled ? '...' : 'Yoz'}
      </button>
    </div>
  );
}

// ── AnalysisResult ───────────────────────────────────────────────────────────
// Rich result panel shared between "Jonli Yozish" and "Video Yuklash" modes.
interface AnalysisResultProps {
  result: { text: string; sentence?: string; gestures?: string[]; translations: any[]; frames_extracted?: number; duration_seconds?: number; error?: string; lm_engine?: string; debug?: any };
  blobUrl: string | null;
  feedbackOpen: boolean;
  feedbackCorrection: string;
  feedbackSubmitted: boolean;
  onFeedbackToggle: () => void;
  onFeedbackChange: (v: string) => void;
  onFeedbackSubmit: () => void;
  onReset: () => void;
  resetLabel: string;
  dark: boolean;
}

function GestureClip({ blobUrl, frameStart, frameEnd, word }: { key?: number; blobUrl: string; frameStart: number; frameEnd: number; word: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fps = 30;
  const tStart = frameStart / fps;
  const tEnd = frameEnd / fps;

  const handlePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = tStart;
    v.play();
  };

  // Pause when reaching end frame
  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime >= tEnd) { v.pause(); v.currentTime = tStart; }
  };

  return (
    <div className="flex flex-col items-center gap-1.5 group cursor-pointer" onClick={handlePlay}>
      <div className="relative w-28 h-20 bg-black rounded-lg overflow-hidden border border-white/10 group-hover:border-primary-accent/50 transition-all">
        <video
          ref={videoRef}
          src={blobUrl}
          className="w-full h-full object-cover"
          preload="metadata"
          playsInline
          muted
          onTimeUpdate={handleTimeUpdate}
        />
        {/* Play icon overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
          <svg className="w-7 h-7 text-white drop-shadow" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
      <span className="text-[10px] font-mono font-bold text-on-surface uppercase tracking-wider">{word}</span>
    </div>
  );
}

function AnalysisResult({
  result, blobUrl, feedbackOpen, feedbackCorrection, feedbackSubmitted,
  onFeedbackToggle, onFeedbackChange, onFeedbackSubmit, onReset, resetLabel, dark,
}: AnalysisResultProps) {
  const base = dark
    ? 'text-white bg-transparent'
    : 'text-on-surface bg-transparent';
  const muted = dark ? 'text-white/50' : 'text-on-surface-variant';
  const card = dark ? 'bg-white/5 border-white/10' : 'bg-surface border-on-surface/10';
  const hasResults   = result.translations?.length > 0;
  const isLowConf    = hasResults && result.translations.some((t: any) => t.low_confidence);
  const success      = hasResults && !isLowConf;
  const sentence     = result.sentence || result.text || '';
  const gestures     = result.gestures || result.translations?.map((t: any) => t.word).filter(Boolean) || [];
  const lmEngine     = result.lm_engine;

  return (
    <div className={`w-full h-full overflow-y-auto flex flex-col gap-0 ${base}`}>
      {/* ── Header strip ── */}
      <div className={`px-5 pt-5 pb-3 flex items-center justify-between border-b ${dark ? 'border-white/10' : 'border-on-surface/8'}`}>
        <div className="flex items-center gap-2">
          {success ? (
            <span className="text-green-400 text-lg">✅</span>
          ) : isLowConf ? (
            <span className="text-orange-400 text-lg">🔶</span>
          ) : (
            <span className="text-yellow-400 text-lg">⚠️</span>
          )}
          <span className="font-serif italic text-base">
            {success ? 'Natija' : isLowConf ? 'Taxminiy Natija' : 'Ishora Aniqlanmadi'}
          </span>
        </div>
        {result.frames_extracted ? (
          <span className={`text-[9px] font-mono uppercase tracking-widest ${muted}`}>
            {result.frames_extracted} kadr · {result.duration_seconds?.toFixed(1)}s
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 p-5 flex-1">
        {/* ── Low confidence tip ── */}
        {isLowConf && (
          <div className={`p-3 rounded-lg border text-xs leading-relaxed ${
            dark ? 'bg-orange-900/20 border-orange-500/30 text-orange-200' : 'bg-orange-50 border-orange-200 text-orange-800'
          }`}>
            <p className="font-bold mb-1">AI ishonmadi — taxminiy natija:</p>
            <p className="opacity-80">Model hali sizning ishoralaringizga o'rganmagan. Quyidagi to'g'irlama tugmasi orqali ma'lumot yuboring — keyingi o'qitishda hisobga olinadi.</p>
            <p className="mt-1.5 opacity-70 text-[10px]">💡 Maslahat: ishorani yoritilgan joyda, kamera markazida, aniq va sekin ko'rsating.</p>
          </div>
        )}

        {(success || isLowConf) ? (
          <>
            {/* ── SENTENCE (Language Model Output) — primary result ── */}
            {sentence && (
              <div className={`p-4 border rounded-xl ${
                isLowConf
                  ? dark ? 'bg-orange-900/15 border-orange-500/30' : 'bg-orange-50 border-orange-200'
                  : dark ? 'bg-primary-accent/10 border-primary-accent/30' : 'bg-primary-accent/5 border-primary-accent/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <p className={`text-[9px] font-mono font-bold uppercase tracking-widest ${muted}`}>
                    {isLowConf ? "Taxminiy tarjima:" : "Tarjima:"}
                  </p>
                  {lmEngine && lmEngine !== 'passthrough' && lmEngine !== 'none' && (
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono uppercase ${
                      lmEngine === 'claude'
                        ? dark ? 'bg-purple-900/30 text-purple-300 border border-purple-500/30' : 'bg-purple-50 text-purple-600 border border-purple-200'
                        : dark ? 'bg-white/8 text-white/40 border border-white/10' : 'bg-on-surface/5 text-on-surface/40 border border-on-surface/10'
                    }`}>
                      {lmEngine === 'claude' ? '✦ Claude LM' : '⚙ Rule-based'}
                    </span>
                  )}
                </div>
                <p className={`font-serif text-xl leading-snug ${
                  isLowConf
                    ? dark ? 'text-orange-200' : 'text-orange-800'
                    : dark ? 'text-white' : 'text-on-surface'
                }`}>
                  "{sentence}"
                </p>
              </div>
            )}

            {/* ── Raw gesture sequence ── */}
            {gestures.length > 0 && (
              <div>
                <p className={`text-[9px] font-mono font-bold uppercase tracking-widest mb-2 ${muted}`}>
                  Aniqlangan ishoralar ({gestures.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.translations.map((t: any, i: number) => (
                    <div key={i} className={`flex items-center gap-1 px-2.5 py-1 border rounded-lg text-xs font-bold ${
                      t.low_confidence
                        ? dark ? 'bg-orange-900/20 border-orange-500/40 text-orange-300' : 'bg-orange-50 border-orange-300 text-orange-700'
                        : dark ? 'bg-white/8 border-white/15 text-white/80' : 'bg-on-surface/5 border-on-surface/15 text-on-surface/80'
                    }`}>
                      {t.word}
                      <span className={`text-[9px] font-normal ${muted}`}>{Math.round(t.confidence * 100)}%</span>
                      {t.low_confidence && <span className="text-[8px] opacity-50">?</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Top-5 candidates (for low confidence) ── */}
            {isLowConf && (result.translations[0]?.top_5 || result.translations[0]?.top_3)?.length > 1 && (
              <div>
                <p className={`text-[9px] font-mono font-bold uppercase tracking-widest mb-2 ${muted}`}>Top-5 variantlar:</p>
                <div className="flex flex-col gap-1">
                  {(result.translations[0].top_5 || result.translations[0].top_3).map(([w, c]: [string, number], i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-4 text-[9px] font-mono ${muted}`}>{i + 1}.</div>
                      <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${dark ? 'bg-white/10' : 'bg-on-surface/10'}`}>
                        <div className={`h-full rounded-full ${i === 0 ? 'bg-orange-400' : i === 1 ? 'bg-yellow-400/60' : 'bg-on-surface/20'}`}
                          style={{ width: `${Math.round(c * 100)}%` }} />
                      </div>
                      <span className={`text-[11px] font-medium min-w-[90px] ${i === 0 ? (dark ? 'text-orange-300' : 'text-orange-700') : muted}`}>{w}</span>
                      <span className={`text-[10px] font-mono min-w-[32px] text-right ${muted}`}>{Math.round(c * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Gesture clips ── */}
            {blobUrl && result.translations.some((t: any) => t.frame_start !== undefined) && (
              <div>
                <p className={`text-[9px] font-mono font-bold uppercase tracking-widest mb-3 ${muted}`}>Ko'rsatilgan imo-ishoralar:</p>
                <div className="flex flex-wrap gap-3">
                  {result.translations.map((t: any, i: number) =>
                    t.frame_start !== undefined ? (
                      <GestureClip
                        key={i}
                        blobUrl={blobUrl}
                        frameStart={t.frame_start}
                        frameEnd={t.frame_end ?? t.frame_start + 30}
                        word={t.word}
                      />
                    ) : null
                  )}
                </div>
                <p className={`text-[9px] mt-1.5 ${muted}`}>Klip bosing — AI nimani ko'rganini ko'ring</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-3 py-2">
            <p className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-on-surface'}`}>
              {result.error || "Ishora aniqlanmadi yoki ishonch juda past."}
            </p>

            {/* ── Show top-3 even on failure (from debug.lstm_top3) ── */}
            {result.debug?.lstm_top3?.length > 0 && (
              <div className={`p-3 rounded-lg border ${dark ? 'bg-white/5 border-white/10' : 'bg-surface border-on-surface/10'}`}>
                <p className={`text-[9px] font-mono font-bold uppercase tracking-widest mb-2 ${muted}`}>
                  AI eng yaqin ko'rdi (past ishonch):
                </p>
                <div className="flex flex-col gap-1.5">
                  {result.debug.lstm_top3.map(([w, c]: [string, number], i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${dark ? 'bg-white/10' : 'bg-on-surface/10'}`}>
                        <div
                          className={`h-full rounded-full transition-all ${
                            i === 0 ? 'bg-orange-400' : i === 1 ? 'bg-yellow-400/70' : 'bg-on-surface/20'
                          }`}
                          style={{ width: `${Math.round(c * 100)}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium min-w-[80px] ${i === 0 ? (dark ? 'text-orange-300' : 'text-orange-700') : muted}`}>{w}</span>
                      <span className={`text-[10px] font-mono ${muted}`}>{Math.round(c * 100)}%</span>
                    </div>
                  ))}
                </div>
                <p className={`text-[9px] mt-2 ${muted}`}>
                  Agar ro'yxatda to'g'ri so'z bor bo'lsa — quyida to'g'irlang
                </p>
              </div>
            )}

            <div className={`text-xs leading-relaxed space-y-1 ${muted}`}>
              <p>📍 <strong>Qo'lingiz</strong> kamera markazida ko'rinib tursin</p>
              <p>💡 <strong>Yoritish</strong> yaxshi bo'lsin (yorug' xona)</p>
              <p>🎬 <strong>Ishora</strong> sekin va aniq ko'rsatilsin</p>
              <p>⏱ Kamida <strong>1-2 soniya</strong> davomida ushlab turing</p>
            </div>
          </div>
        )}

        {/* ── Feedback form ── */}
        <div className={`border rounded-lg overflow-hidden ${dark ? 'border-white/10' : 'border-on-surface/10'}`}>
          {feedbackSubmitted ? (
            <div className={`px-4 py-3 flex items-center gap-2 text-xs ${dark ? 'bg-green-900/20 text-green-300' : 'bg-green-50 text-green-700'}`}>
              <span>✅</span>
              <span className="font-medium">Rahmat! Bu ma'lumot datasetni yaxshilashda yordam beradi.</span>
            </div>
          ) : (
            <>
              <button
                onClick={onFeedbackToggle}
                className={`w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  dark
                    ? 'bg-white/5 hover:bg-white/8 text-white/60 hover:text-white/80'
                    : 'bg-on-surface/4 hover:bg-on-surface/8 text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>Natija noto'g'rimi?</span>
                <span className="text-base">{feedbackOpen ? '▲' : '▼'}</span>
              </button>
              {feedbackOpen && (
                <div className={`p-4 flex flex-col gap-3 ${dark ? 'bg-white/3' : 'bg-on-surface/2'}`}>
                  <p className={`text-[10px] ${muted}`}>
                    AI: <span className={`font-bold ${dark ? 'text-white/70' : 'text-on-surface'}`}>"{result.text || 'aniqlanmadi'}"</span>
                  </p>
                  <div>
                    <label className={`text-[9px] font-mono font-bold uppercase tracking-widest block mb-1.5 ${muted}`}>
                      To'g'ri tarjimani yozing:
                    </label>
                    <input
                      type="text"
                      value={feedbackCorrection}
                      onChange={e => onFeedbackChange(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && onFeedbackSubmit()}
                      placeholder="Masalan: Assalomu alaykum"
                      className={`w-full px-3 py-2 text-sm outline-none border rounded-lg transition-colors ${
                        dark
                          ? 'bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-primary-accent/60'
                          : 'bg-surface border-on-surface/20 text-on-surface placeholder:text-on-surface/30 focus:border-primary-accent/60'
                      }`}
                    />
                  </div>
                  <button
                    onClick={onFeedbackSubmit}
                    disabled={!feedbackCorrection.trim()}
                    className="self-end px-4 py-1.5 bg-primary-accent hover:bg-primary-accent/80 disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer rounded-lg"
                  >
                    Yuborish
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Reset button ── */}
        <button
          onClick={onReset}
          className={`self-center px-5 py-2 border font-bold text-xs tracking-wider transition-colors cursor-pointer rounded-full ${
            dark
              ? 'bg-white/8 hover:bg-white/15 border-white/15 text-white/70 hover:text-white'
              : 'bg-on-surface/5 hover:bg-on-surface/10 border-on-surface/10 text-on-surface'
          }`}
        >
          {resetLabel}
        </button>
      </div>
    </div>
  );
}

export default function TranslatorView({
  highContrast,
  textSize,
  cameraSelected, 
  micSelected,
  preSelectedGestureId,
  onClearPreSelected
}: TranslatorViewProps) {
  // Real API Config
  const wsUrl = "ws://localhost:8000/ws/translate/";
  const apiUrl = "http://localhost:8000/api/v1/";

  // Tab State
  const [activeTab, setActiveTab] = useState<'sign-to-text' | 'speech-to-sign'>('sign-to-text');
  
  // Tab 1 (Sign-to-Text) Mode state: 'live' (Real webcam) vs 'demo' (Mock triggers)
  const [mode, setMode] = useState<'live' | 'demo' | 'record' | 'upload'>('record');

  // Core active states
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);
  const [audioMuted, setAudioMuted] = useState(false);
  const [confidence, setConfidence] = useState(97);
  const [transcribedText, setTranscribedText] = useState("Imo-ishora ko'rsating yoki pastdagi tugmalar yordamida sinab ko'ring...");
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  // WebSocket Connection
  const [wsStatus, setWsStatus] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  const wsRef = useRef<WebSocket | null>(null);
  const typewriterIntervalRef = useRef<any>(null);

  // MediaPipe & Camera Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraInstanceRef = useRef<any>(null);
  const handsInstanceRef = useRef<any>(null);
  const mpProcessingRef = useRef(false);
  const renderLoopRef = useRef<number | null>(null);
  const lastWsSendRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const latestMediaPipeResultsRef = useRef<any>(null);

  // Buffer state
  const [isBuffering, setIsBuffering] = useState(false);
  const [bufferingProgress, setBufferingProgress] = useState({ collected: 0, needed: 30 });
  const [top3Predictions, setTop3Predictions] = useState<{word: string, confidence: number}[]>([]);

  // Speech-to-Sign Custom phrase state
  const [customPhrase, setCustomPhrase] = useState('');

  // Audio Recording (Whisper STT)
  const [audioRecording, setAudioRecording] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [handsDetected, setHandsDetected] = useState(0); // how many hands MediaPipe sees

  // ── Record & Analyze mode ──────────────────────────────────────
  const [videoRecording, setVideoRecording] = useState(false);
  const [videoRecordingSecs, setVideoRecordingSecs] = useState(0);
  const [videoAnalyzing, setVideoAnalyzing] = useState(false);
  const [videoResult, setVideoResult] = useState<{text: string; sentence?: string; gestures?: string[]; translations: any[]; duration_seconds?: number; frames_extracted?: number; error?: string; lm_engine?: string; debug?: any} | null>(null);
  const [uploadAnalyzing, setUploadAnalyzing] = useState(false);
  const [uploadResult, setUploadResult] = useState<{text: string; sentence?: string; gestures?: string[]; translations: any[]; frames_extracted?: number; duration_seconds?: number; error?: string; lm_engine?: string; debug?: any} | null>(null);
  // Shared video blob URL for gesture clip replay
  const [analysisBlobUrl, setAnalysisBlobUrl] = useState<string | null>(null);
  // Feedback / correction form
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackCorrection, setFeedbackCorrection] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const videoMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const videoTimerRef = useRef<any>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const recordPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Sequential Playback queue state (Large Player)
  const [videoQueue, setVideoQueue] = useState<any[]>([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState<number>(0);
  const [isPlayingQueue, setIsPlayingQueue] = useState(false);
  const videoPlayerRef = useRef<HTMLVideoElement | null>(null);
  const [queueMessage, setQueueMessage] = useState<string>("");
  // Refs to avoid stale closures in video onEnded callbacks
  const videoQueueRef = useRef<any[]>([]);
  const currentQueueIndexRef = useRef<number>(0);
  const letterTimerRef = useRef<any>(null);

  // Camera Diagnostic state
  const [cameraDiagnostic, setCameraDiagnostic] = useState<{
    apiAvailable: boolean;
    permission: 'granted' | 'denied' | 'prompt' | 'unknown';
    secureContext: boolean;
    webrtcSupported: boolean;
  } | null>(null);

  // Sign reference placeholder
  const [gestures, setGestures] = useState<SignGesture[]>([]);
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [activeSign, setActiveSign] = useState<SignGesture>(GESTURE_LIBRARY[3]); // Default "Help"
  const [seekProgress, setSeekProgress] = useState(0);

  // History log state
  const [history, setHistory] = useState<GestureHistoryItem[]>(INITIAL_HISTORY);

  // Template recording mode
  const [recordingMode, setRecordingMode] = useState(false);
  const [recordingGestureId, setRecordingGestureId] = useState<number | null>(null);
  const [recordingGestureWord, setRecordingGestureWord] = useState<string>('');
  const [recordingProgress, setRecordingProgress] = useState({ collected: 0, needed: 30 });
  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'saved' | 'error'>('idle');

  // Visual effects
  const [webcamFlash, setWebcamFlash] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);

  // Dynamic Abstract skeleton dots for Simulyatsiya (Demo) mode
  const [demoDots, setDemoDots] = useState<{x: number, y: number}[]>([]);

  // Map backend gestures to UI gestures
  const mapBackendGestureToSignGesture = (g: any): SignGesture => {
    let category: 'basics' | 'healthcare' | 'emergency' | 'daily' = 'basics';
    const wordLower = g.word.toLowerCase();
    
    if (['shifokor', 'dori', 'kasal', 'ogriq', 'ogʻriq', 'tibbiyot', 'shifoxona', 'kasalxona', 'yurak'].some(kw => wordLower.includes(kw))) {
      category = 'healthcare';
    } else if (['yordam', 'xavf', 'tez yordam', 'favqulodda', 'politsiya', 'yongin', 'yongʻin', 'polisiya'].some(kw => wordLower.includes(kw))) {
      category = 'emergency';
    } else if (['salom', 'rahmat', 'iltimos', 'ism', 'yaxshi', 'yomon', 'ha', 'yoq', 'yoʻq'].some(kw => wordLower.includes(kw))) {
      category = 'basics';
    } else if (['oila', 'doʻst', 'dost', 'uy', 'maktab', 'ish', 'ovqat', 'suv', 'aka', 'uka', 'singil', 'opa', 'ona', 'ota'].some(kw => wordLower.includes(kw))) {
      category = 'daily';
    } else {
      category = 'daily';
    }

    let level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner';
    if (g.word.length > 8) {
      level = 'Advanced';
    } else if (g.word.length > 5) {
      level = 'Intermediate';
    }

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

    return {
      id: String(g.id || wordLower),
      title,
      category,
      isVerified: true,
      isEssential: category === 'emergency' || category === 'healthcare',
      imagePlaceholder,
      description: g.description || `${title} imo-ishora harakati va skelet modeli.`,
      level,
      videoUrl: g.video_url || undefined,
      gestureType: g.gesture_type || 'word',
    };
  };

  // Fetch gestures list once on mount
  useEffect(() => {
    const fetchGestures = async () => {
      try {
        const res = await fetch(`${apiUrl}gestures/`);
        if (!res.ok) throw new Error("Could not connect");
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.results || []);
        if (list.length > 0) {
          const mapped = list.map(mapBackendGestureToSignGesture);
          setGestures(mapped);
        } else {
          setGestures(GESTURE_LIBRARY);
        }
      } catch (err) {
        console.error("Failed to fetch translator gestures:", err);
        setGestures(GESTURE_LIBRARY);
      }
    };
    fetchGestures();
  }, []);

  // Cleanup typewriter interval on unmount
  useEffect(() => {
    return () => {
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
      }
    };
  }, []);

  // Keep queue refs in sync with state for stale-closure-safe event handlers
  useEffect(() => { videoQueueRef.current = videoQueue; }, [videoQueue]);
  useEffect(() => { currentQueueIndexRef.current = currentQueueIndex; }, [currentQueueIndex]);

  // Camera diagnostics runner
  const runCameraDiagnostics = async () => {
    const apiAvailable = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const secureContext = window.isSecureContext;
    const webrtcSupported = typeof (window as any).RTCPeerConnection !== 'undefined';

    let permission: 'granted' | 'denied' | 'prompt' | 'unknown' = 'unknown';
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: 'camera' as any });
        permission = result.state as any;
      }
    } catch (e) {
      permission = 'unknown';
    }

    setCameraDiagnostic({ apiAvailable, permission, secureContext, webrtcSupported });
  };

  // Run camera diagnostics on mount
  useEffect(() => { runCameraDiagnostics(); }, []);

  // Fingerspelling letter timer: auto-advance after duration when current item is a letter
  useEffect(() => {
    if (letterTimerRef.current) {
      clearTimeout(letterTimerRef.current);
      letterTimerRef.current = null;
    }
    if (!isPlayingQueue) return;
    const currentItem = videoQueue[currentQueueIndex];
    if (!currentItem || currentItem.type !== 'letter') return;

    letterTimerRef.current = setTimeout(() => {
      letterTimerRef.current = null;
      const nextIdx = currentQueueIndexRef.current + 1;
      if (nextIdx < videoQueueRef.current.length) {
        setCurrentQueueIndex(nextIdx);
      } else {
        setIsPlayingQueue(false);
        setQueueMessage("Ijro yakunlandi.");
      }
    }, currentItem.duration || 800);

    return () => {
      if (letterTimerRef.current) {
        clearTimeout(letterTimerRef.current);
        letterTimerRef.current = null;
      }
    };
  }, [currentQueueIndex, isPlayingQueue, videoQueue]);

  // Set randomized skeleton mesh dots in Demo Mode to make it look responsive and elegant
  useEffect(() => {
    if (mode === 'demo') {
      const interval = setInterval(() => {
        const dots = [];
        for (let i = 0; i < 21; i++) {
          dots.push({
            x: 200 + Math.random() * 240,
            y: 120 + Math.random() * 240
          });
        }
        setDemoDots(dots);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [mode]);

  // Handle pre-selected gesture loaded from Library
  useEffect(() => {
    if (preSelectedGestureId && gestures.length > 0) {
      const selected = gestures.find(g => g.id === preSelectedGestureId) || 
                       GESTURE_LIBRARY.find(g => g.id === preSelectedGestureId);
      if (selected) {
        // Automatically switch to Tab 2 (Speech/Text to Sign) to show the giant player
        setActiveTab('speech-to-sign');
        setActiveSign(selected);
        setWebcamFlash(true);
        setGlitchActive(true);
        setIsProcessing(true);
        setConfidence(99);

        const titleText = selected.title || (selected as any).word || "Imo-ishora";
        const textToType = `Kutubxonadan yuklangan ishora: "${titleText.toUpperCase()}"`;
        typewriterText(textToType);
        
        setTimeout(() => {
          setWebcamFlash(false);
          setGlitchActive(false);
          setIsProcessing(false);
        }, 400);

        const now = new Date();
        const newLog: GestureHistoryItem = {
          id: Date.now().toString(),
          gestureName: titleText.toUpperCase(),
          confidence: 0.99,
          detectedAt: "Hozirgina",
          category: selected.category || "basics",
          timestamp: now.toISOString(),
        };
        setHistory((prev) => [newLog, ...prev]);

        requestSignPlaybackQueue(titleText.toLowerCase());
      }
      
      if (onClearPreSelected) {
        onClearPreSelected();
      }
    }
  }, [preSelectedGestureId, gestures]);

  // --- WebSocket Lifecycle ---
  useEffect(() => {
    if (cameraActive && mode === 'live') {
      connectWebSocket();
    } else {
      disconnectWebSocket();
    }
    return () => disconnectWebSocket();
  }, [cameraActive, mode]);

  // Expose recording API globally for LibraryView / console testing
  useEffect(() => {
    (window as any).startTemplateRecording = startTemplateRecording;
    (window as any).cancelTemplateRecording = cancelTemplateRecording;
    (window as any).captureDebugBuffer = captureDebugBuffer;
    return () => {
      delete (window as any).startTemplateRecording;
      delete (window as any).cancelTemplateRecording;
      delete (window as any).captureDebugBuffer;
    };
  });

  const connectWebSocket = () => {
    if (wsRef.current) return;

    setWsStatus("connecting");
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setWsStatus("connected");
      console.log("WebSocket connected to recognition server!");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
      wsRef.current = null;
    };

    ws.onerror = (err) => {
      console.error("WS connection error:", err);
      setWsStatus("disconnected");
    };

    wsRef.current = ws;
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setWsStatus("disconnected");
    }
  };

  // Debug: capture current buffer for analysis
  const captureDebugBuffer = (label: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "save_debug", label }));
      console.log(`[Debug] Buffer capture yuborildi: ${label}`);
    }
  };

  /** Start recording a JS-MediaPipe template for a gesture via WebSocket. */
  const startTemplateRecording = (gestureId: number, gestureWord: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      alert("WebSocket ulanmagan. Kamera rejimini yoqing.");
      return;
    }
    setRecordingGestureId(gestureId);
    setRecordingGestureWord(gestureWord);
    setRecordingStatus('recording');
    setRecordingProgress({ collected: 0, needed: 30 });
    wsRef.current.send(JSON.stringify({
      type: "start_recording",
      gesture_id: gestureId,
      gesture_word: gestureWord,
    }));
    console.log(`[Recording] start_recording yuborildi: ${gestureWord} (id=${gestureId})`);
  };

  /** Cancel ongoing template recording. */
  const cancelTemplateRecording = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "cancel_recording" }));
    }
    setRecordingMode(false);
    setRecordingStatus('idle');
  };

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case "debug_saved":
        console.log(`[Debug] Buffer saqlandi: ${data.path} shape=${data.shape}`);
        break;
      case "buffering":
        setIsBuffering(true);
        setIsProcessing(true);
        setBufferingProgress({
          collected: data.frames_collected,
          needed: data.frames_needed,
        });
        break;

      case "gesture_detected":
        setIsBuffering(false);
        setIsProcessing(false);
        setConfidence(Math.round(data.confidence * 100));
        if (data.top_3) {
          setTop3Predictions(data.top_3);
        }
        
        // Typewriter translation output
        typewriterText(data.word.toUpperCase());

        // Add to history
        const now = new Date();
        const newLog: GestureHistoryItem = {
          id: Date.now().toString(),
          gestureName: data.word.toUpperCase(),
          confidence: data.confidence,
          detectedAt: "Hozirgina",
          category: "basics",
          timestamp: now.toISOString(),
        };
        setHistory((prev) => [newLog, ...prev]);

        // Trigger sign preview
        const matchingSign = gestures.find(s => s.id === data.word.toLowerCase() || s.title.toLowerCase() === data.word.toLowerCase()) || 
                             GESTURE_LIBRARY.find(s => s.id === data.word.toLowerCase());
        if (matchingSign) {
          setActiveSign(matchingSign);
        }

        // Voice synthesizer fallback
        if (!audioMuted) {
          speakUtterance(data.word);
        }

        // Auto-lookup sign video for detected word
        requestSignPlaybackQueue(data.word);
        break;

      case "low_confidence":
        setIsBuffering(false);
        setConfidence(Math.round(data.confidence * 100));
        if (data.top_3) {
          setTop3Predictions(data.top_3);
        }
        console.log(`[WS low_confidence] conf=${data.confidence?.toFixed(3)} msg=${data.message} top3=${JSON.stringify(data.top_3?.slice(0,2))}`);
        setTranscribedText("Ishora aniqlanmadi");
        break;

      case "sign_videos":
        if (data.videos && data.videos.length > 0) {
          playVideosQueue(data.videos);
        }
        break;

      // ── Template recording events ──────────────────────────────
      case "recording_started":
        setRecordingMode(true);
        setRecordingStatus('recording');
        setRecordingProgress({ collected: 0, needed: data.frames_needed || 30 });
        console.log(`[Recording] Boshlandi: ${data.gesture_word}`);
        break;

      case "recording_progress":
        setRecordingProgress({ collected: data.frames_collected, needed: data.frames_needed });
        break;

      case "template_saved":
        setRecordingMode(false);
        setRecordingStatus('saved');
        setRecordingProgress({ collected: 30, needed: 30 });
        console.log(`[Recording] Shablon saqlandi: ${data.gesture_word}`);
        setTimeout(() => setRecordingStatus('idle'), 3000);
        break;

      case "recording_cancelled":
        setRecordingMode(false);
        setRecordingStatus('idle');
        break;
    }
  };

  // Accessible Confidence Rating Converter
  const getAccessibleConfidenceLabel = (confScore: number) => {
    if (confScore >= 90) return { label: "Juda aniq", color: "bg-green-500/10 text-green-600 border border-green-500/20" };
    if (confScore >= 70) return { label: "O'rtacha", color: "bg-yellow-500/10 text-yellow-600 border border-yellow-500/20" };
    return { label: "Noaniq / Qayta urinib ko'ring", color: "bg-rose-500/10 text-rose-600 border border-rose-500/20" };
  };

  // Voice synthesis speaker
  const speakUtterance = (word: string) => {
    try {
      const syn = window.speechSynthesis;
      if (syn && !syn.speaking) {
        const u = new SpeechSynthesisUtterance(word);
        u.lang = "uz-UZ";
        syn.speak(u);
      }
    } catch (e) {}
  };

  // --- MediaPipe Skeletal Tracking Hook ---
  useEffect(() => {
    if (cameraActive && mode === 'live') {
      startCameraTracking();
    } else {
      stopCameraTracking();
    }
    return () => stopCameraTracking();
  }, [cameraActive, mode]);

  const startCameraTracking = async () => {
    setCameraPermissionError(null);
    const mpHands = (window as any).Hands;

    if (!mpHands) {
      console.warn("MediaPipe Hands is still loading...");
      setTimeout(startCameraTracking, 1000);
      return;
    }

    try {
      // Get camera stream directly with fallback for Atlas and restrictive browsers
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
      } catch (err) {
        console.warn("User-facing camera failed, falling back to default video device (Atlas browser fix):", err);
        stream = await navigator.mediaDevices.getUserMedia({
          video: true
        });
      }
      
      streamRef.current = stream;

      // Assign stream to the hidden video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current!.play().catch(() => {});
        };
      }

      // Setup MediaPipe Hands
      const hands = new mpHands({
        locateFile: (file: string) => `/mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 0, // Lite model — faster, better real-time performance
        minDetectionConfidence: 0.3, // Lower threshold → detects hands in more conditions
        minTrackingConfidence: 0.3,
      });

      hands.onResults(onMediaPipeResults);
      handsInstanceRef.current = hands;

      setTranscribedText("Kamera faol. AI imo-ishora qilishingizni kutmoqda...");

      // Start continuous render loop (decoupled from MediaPipe)
      const renderLoop = () => {
        if (!videoRef.current || !canvasRef.current) {
          renderLoopRef.current = requestAnimationFrame(renderLoop);
          return;
        }

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          renderLoopRef.current = requestAnimationFrame(renderLoop);
          return;
        }

        const video = videoRef.current;

        // Always draw live camera feed (mirror effect)
        if (video.readyState >= 2) {
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-canvas.width, 0);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        }

        // Draw Skeletal dots and lines safely inside the animation loop to prevent concurrency locks
        const results = latestMediaPipeResultsRef.current;
        if (results && results.multiHandLandmarks) {
          for (let idx = 0; idx < results.multiHandLandmarks.length; idx++) {
            const landmarks = results.multiHandLandmarks[idx];
            if (!landmarks) continue;

            let handedness = "Right";
            if (
              results.multiHandedness && 
              results.multiHandedness[idx] && 
              results.multiHandedness[idx].classification && 
              results.multiHandedness[idx].classification[0]
            ) {
              handedness = results.multiHandedness[idx].classification[0].label;
            }

            ctx.save();
            ctx.scale(-1, 1);
            ctx.translate(-canvas.width, 0);

            const activeColor = handedness === "Left" ? "#38bdf8" : "#C56C39";

            // 1. Draw connecting lines between landmarks (skeletal connections)
            const HAND_CONNECTIONS = [
              [0, 1], [1, 2], [2, 3], [3, 4],     // Thumb
              [0, 5], [5, 6], [6, 7], [7, 8],     // Index
              [9, 10], [10, 11], [11, 12],        // Middle
              [13, 14], [14, 15], [15, 16],       // Ring
              [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
              [5, 9], [9, 13], [13, 17]           // Palm
            ];

            ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
            ctx.lineWidth = 1.8;
            for (const [start, end] of HAND_CONNECTIONS) {
              const ptStart = landmarks[start];
              const ptEnd = landmarks[end];
              if (ptStart && ptEnd) {
                const sx = (ptStart.x || 0) * canvas.width;
                const sy = (ptStart.y || 0) * canvas.height;
                const ex = (ptEnd.x || 0) * canvas.width;
                const ey = (ptEnd.y || 0) * canvas.height;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();
              }
            }

            // 2. Draw dots (landmarks)
            ctx.fillStyle = activeColor;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;

            for (const pt of landmarks) {
              const cx = (pt.x || 0) * canvas.width;
              const cy = (pt.y || 0) * canvas.height;
              ctx.beginPath();
              ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
              ctx.fill();
              ctx.stroke();
            }

            ctx.restore();
          }
        }

        // Throttle MediaPipe sends to ~15fps to prevent queue buildup
        const now = performance.now();
        const elapsed = now - lastWsSendRef.current;

        if (
          !mpProcessingRef.current &&
          elapsed > 66 &&
          video.readyState >= 2 &&
          handsInstanceRef.current
        ) {
          mpProcessingRef.current = true;
          lastWsSendRef.current = now;

          handsInstanceRef.current
            .send({ image: video })
            .then(() => {
              mpProcessingRef.current = false;
            })
            .catch((err: any) => {
              console.warn("MediaPipe send error:", err);
              mpProcessingRef.current = false;
            });
        }

        renderLoopRef.current = requestAnimationFrame(renderLoop);
      };

      renderLoopRef.current = requestAnimationFrame(renderLoop);
    } catch (err: any) {
      console.error("Camera MediaPipe error:", err);
      if (err.name === "NotAllowedError" || err.message?.includes("Permission denied")) {
        setCameraPermissionError("Kameraga ruxsat berilmadi. Iltimos brauzer sozlamasidan Kamerani ruxsat bering.");
      } else {
        setCameraPermissionError(`Kamera faollashtirilmadi: ${err.message || err.name}`);
      }
      setCameraActive(false);
      runCameraDiagnostics();
    }
  };

  const stopCameraTracking = () => {
    // Cancel the render loop
    if (renderLoopRef.current) {
      cancelAnimationFrame(renderLoopRef.current);
      renderLoopRef.current = null;
    }
    // Stop camera stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    // Close MediaPipe Hands instance
    if (handsInstanceRef.current) {
      try { handsInstanceRef.current.close(); } catch (e) {}
      handsInstanceRef.current = null;
    }
    // Clear canvas and ref
    latestMediaPipeResultsRef.current = null;
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    mpProcessingRef.current = false;
  };

  const onMediaPipeResults = (results: any) => {
    try {
      // Store latest results for synchronized rendering inside renderLoop
      latestMediaPipeResultsRef.current = results;

      // Extract landmark coordinates for the skeleton overlay
      let leftHand = new Array(63).fill(0);
      let rightHand = new Array(63).fill(0);

      const numHands = results.multiHandLandmarks?.length || 0;
      setHandsDetected(numHands);

      if (results.multiHandLandmarks) {
        for (let idx = 0; idx < results.multiHandLandmarks.length; idx++) {
          const landmarks = results.multiHandLandmarks[idx];
          if (!landmarks) continue;

          let handedness = "Right";
          if (
            results.multiHandedness &&
            results.multiHandedness[idx] &&
            results.multiHandedness[idx].classification &&
            results.multiHandedness[idx].classification[0]
          ) {
            handedness = results.multiHandedness[idx].classification[0].label;
          }

          const coords: number[] = [];
          for (const pt of landmarks) {
            coords.push(pt.x || 0, pt.y || 0, pt.z || 0);
          }

          // In JS MediaPipe with front camera, handedness may be inverted.
          // We map: Left label → slot 0, Right label → slot 1.
          // _combined_distance in backend handles both orderings.
          if (handedness === "Left") {
            leftHand = coords;
          } else {
            rightHand = coords;
          }
        }
      }

      // Throttle WS sends separately (~15fps is handled by render loop, but we still check)
      const combinedFeatures = [...leftHand, ...rightHand];

      // Debug: log landmark stats every 30 frames
      const _nonZeroA = leftHand.filter(v => v !== 0).length;
      const _nonZeroB = rightHand.filter(v => v !== 0).length;
      if (_nonZeroA > 0 || _nonZeroB > 0) {
        const _stdA = leftHand.length > 0 ? Math.sqrt(leftHand.reduce((s,v) => s + v*v, 0) / leftHand.length - Math.pow(leftHand.reduce((s,v) => s+v,0)/leftHand.length,2)) : 0;
        const _stdB = rightHand.length > 0 ? Math.sqrt(rightHand.reduce((s,v) => s + v*v, 0) / rightHand.length - Math.pow(rightHand.reduce((s,v) => s+v,0)/rightHand.length,2)) : 0;
        console.log(`[Landmark] slotA nonzero=${_nonZeroA}/63 std≈${_stdA.toFixed(3)} | slotB nonzero=${_nonZeroB}/63 std≈${_stdB.toFixed(3)}`);
      }

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "landmarks",
            landmarks: combinedFeatures,
          })
        );
      }
    } catch (error) {
      console.error("onMediaPipeResults xatolik:", error);
    }
  };

  // ── Video Record & Analyze ────────────────────────────────────

  const startVideoRecording = async () => {
    setVideoResult(null);
    videoChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      videoStreamRef.current = stream;
      if (recordPreviewRef.current) {
        recordPreviewRef.current.srcObject = stream;
        recordPreviewRef.current.play().catch(() => {});
      }

      // Preferred codec: webm/vp8 or mp4
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      videoMediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) videoChunksRef.current.push(e.data); };
      recorder.start(200);
      setVideoRecording(true);
      setVideoRecordingSecs(0);

      videoTimerRef.current = setInterval(() => {
        setVideoRecordingSecs(s => {
          if (s >= 30) { stopVideoRecording(); return s; }
          return s + 1;
        });
      }, 1000);
    } catch (err: any) {
      alert('Kameraga ruxsat berilmadi: ' + err.message);
    }
  };

  const stopVideoRecording = async () => {
    clearInterval(videoTimerRef.current);
    setVideoRecording(false);

    const recorder = videoMediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') return;

    await new Promise<void>(res => {
      recorder.onstop = () => res();
      recorder.stop();
    });

    // Stop camera stream
    videoStreamRef.current?.getTracks().forEach(t => t.stop());
    if (recordPreviewRef.current) recordPreviewRef.current.srcObject = null;

    const blob = new Blob(videoChunksRef.current, { type: recorder.mimeType });
    await sendVideoForAnalysis(blob, recorder.mimeType);
  };

  const sendVideoForAnalysis = async (blob: Blob, mimeType: string) => {
    setVideoAnalyzing(true);
    setVideoResult(null);
    setFeedbackOpen(false);
    setFeedbackCorrection('');
    setFeedbackSubmitted(false);
    // Store blob URL for gesture clip replay
    if (analysisBlobUrl) URL.revokeObjectURL(analysisBlobUrl);
    const blobUrl = URL.createObjectURL(blob);
    setAnalysisBlobUrl(blobUrl);
    try {
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const formData = new FormData();
      formData.append('video', blob, `gesture.${ext}`);

      const apiBase = (window as any).__API_URL__ || 'http://localhost:8000/api/v1/';
      const resp = await fetch(`${apiBase}translator/analyze-video/`, {
        method: 'POST',
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Server xatoligi');
      setVideoResult({
        text: data.text || '',
        sentence: data.sentence || data.text || '',
        gestures: data.gestures || [],
        translations: data.translations || [],
        duration_seconds: data.duration_seconds || 0,
        frames_extracted: data.frames_extracted || 0,
        lm_engine: data.lm_engine,
        debug: data.debug,
      });
      // Also push to transcribed text
      if (data.text) setTranscribedText(data.text);
    } catch (err: any) {
      setVideoResult({ text: '', translations: [], error: err.message });
    } finally {
      setVideoAnalyzing(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadAnalyzing(true);
    setUploadResult(null);
    setFeedbackOpen(false);
    setFeedbackCorrection('');
    setFeedbackSubmitted(false);
    // Store blob URL for gesture clip replay
    if (analysisBlobUrl) URL.revokeObjectURL(analysisBlobUrl);
    const blobUrl = URL.createObjectURL(file);
    setAnalysisBlobUrl(blobUrl);
    try {
      const formData = new FormData();
      formData.append('video', file, file.name);
      const apiBase = (window as any).__API_URL__ || 'http://localhost:8000/api/v1/';
      const resp = await fetch(`${apiBase}translator/analyze-video/`, {
        method: 'POST',
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Server xatoligi');
      setUploadResult({ text: data.text || '', sentence: data.sentence || data.text || '', gestures: data.gestures || [], translations: data.translations || [], frames_extracted: data.frames_extracted, duration_seconds: data.duration_seconds, lm_engine: data.lm_engine, debug: data.debug });
      if (data.text) setTranscribedText(data.text);
    } catch (err: any) {
      setUploadResult({ text: '', translations: [], error: err.message });
    } finally {
      setUploadAnalyzing(false);
      e.target.value = '';
    }
  };

  // Feedback submission — stores correction for dataset collection
  const submitFeedback = async () => {
    if (!feedbackCorrection.trim()) return;
    const activeResult = videoResult || uploadResult;
    const payload = {
      ai_result: activeResult?.text || '',
      correction: feedbackCorrection.trim(),
      source: mode,
    };
    try {
      const apiBase = (window as any).__API_URL__ || 'http://localhost:8000/api/v1/';
      await fetch(`${apiBase}translator/feedback/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Feedback endpoint may not exist yet — silently ignore, just mark submitted
    }
    setFeedbackSubmitted(true);
    setFeedbackOpen(false);
  };

  // --- Speech Recording STT Trigger (Web Speech API) ---
  const toggleSpeechRecording = async () => {
    if (audioRecording) {
      setAudioRecording(false);
      // Stop logic is handled by recognition.stop() internally if we kept a ref,
      // but typically we can just rely on state.
      if ((window as any).activeSpeechRecognition) {
        (window as any).activeSpeechRecognition.stop();
      }
    } else {
      setMicPermissionError(null);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        // Fallback to Whisper API if browser doesn't support Web Speech API
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          audioChunksRef.current = [];

          mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunksRef.current.push(e.data);
          };

          mediaRecorder.onstop = async () => {
            const blob = new Blob(audioChunksRef.current, { type: "audio/wav" });
            await uploadVoiceToSTT(blob);
          };

          mediaRecorderRef.current = mediaRecorder;
          mediaRecorder.start();
          setAudioRecording(true);
          
          // Auto stop after 5 seconds for fallback
          setTimeout(() => {
            if (mediaRecorder.state === "recording") {
              mediaRecorder.stop();
              setAudioRecording(false);
              mediaRecorder.stream.getTracks().forEach((t) => t.stop());
            }
          }, 5000);
          
        } catch (err: any) {
          console.error("Microphone access failed:", err);
          setMicPermissionError("Mikrofonni ochishga ruxsat yo'q yoki brauzer qo'llab-quvvatlamaydi.");
        }
        return;
      }

      // Use Web Speech API (Real-time)
      const recognition = new SpeechRecognition();
      recognition.lang = 'uz-UZ';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      
      (window as any).activeSpeechRecognition = recognition;

      recognition.onstart = () => {
        setAudioRecording(true);
        setCustomPhrase("Eshitmoqdaman...");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCustomPhrase(transcript);
        requestSignPlaybackQueue(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition xatosi:", event.error);
        if (event.error === 'not-allowed') {
          setMicPermissionError("Mikrofonni ochishga ruxsat berilmadi.");
        } else {
          setMicPermissionError(`Ovozni aniqlashda xatolik: ${event.error}`);
        }
        setAudioRecording(false);
      };

      recognition.onend = () => {
        setAudioRecording(false);
      };

      try {
        recognition.start();
      } catch (e) {
        console.error("Recognition start error:", e);
        setAudioRecording(false);
      }
    }
  };

  const uploadVoiceToSTT = async (blob: Blob) => {
    setAudioLoading(true);
    const fd = new FormData();
    fd.append("audio", blob, "speech.wav");
    fd.append("language", "uz");

    try {
      const res = await fetch(`${apiUrl}translator/speech-to-text/`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) throw new Error("STT error");
      const data = await res.json();
      if (data.text) {
        setCustomPhrase(data.text);
        await requestSignPlaybackQueue(data.text);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAudioLoading(false);
    }
  };

  // --- Playback Queue Logic ---
  const requestSignPlaybackQueue = async (phrase: string) => {
    if (!phrase.trim()) return;
    setQueueMessage("Mos ishoralar qidirilmoqda...");
    setIsPlayingQueue(false);
    setVideoQueue([]);

    try {
      const res = await fetch(`${apiUrl}gestures/lookup/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: phrase,
          language: "uz",
        }),
      });

      if (!res.ok) throw new Error("Lookup error");
      const data = await res.json();

      if (data.results && data.results.length > 0) {
        playVideosQueue(data.results);
      } else {
        setQueueMessage("Hech qanday imo-ishora topilmadi.");
      }
    } catch (err) {
      console.error(err);
      setQueueMessage("Ishora videosini yuklashda xatolik yuz berdi.");
    }
  };

  const playVideosQueue = (items: any[]) => {
    // Build a flattened playback queue: videos for found words, fingerspelling letters for unknown words
    const flatQueue: any[] = [];
    const originalPhrase = items.map(i => i.word).join(' ').toUpperCase();

    for (const item of items) {
      if (item.found && item.video_url) {
        flatQueue.push({ 
          type: 'video', 
          word: item.word, 
          originalPhrase,
          video_url: item.video_url, 
          duration_ms: item.duration_ms || 2000 
        });
      } else {
        // Fingerspelling fallback: decompose word into individual letters
        const cleanWord = (item.word || '').replace(/[^a-zA-Z]/g, '').toUpperCase();
        if (cleanWord.length > 0) {
          for (const char of cleanWord) {
            const letterGesture = gestures.find(g => g.title.toUpperCase() === char && g.gestureType === 'alphabet');
            flatQueue.push({ 
              type: 'letter', 
              word: item.word, 
              originalPhrase,
              letter: char, 
              duration: 800,
              video_url: letterGesture?.videoUrl || null
            });
          }
        }
      }
    }

    if (flatQueue.length === 0) {
      setVideoQueue([]);
      setCurrentQueueIndex(0);
      setIsPlayingQueue(false);
      setQueueMessage("Lug'atda ushbu so'zlar bo'yicha video mavjud emas.");
      return;
    }

    setVideoQueue(flatQueue);
    setCurrentQueueIndex(0);
    setIsPlayingQueue(true);
    setQueueMessage("");
  };

  const handleVideoEnded = () => {
    // Use refs to avoid stale closure values
    const nextIdx = currentQueueIndexRef.current + 1;
    if (nextIdx < videoQueueRef.current.length) {
      setCurrentQueueIndex(nextIdx);
    } else {
      setIsPlayingQueue(false);
      setQueueMessage("Ijro yakunlandi.");
    }
  };

  // Typewriter effect subtitle printing
  const typewriterText = (text: string) => {
    if (typewriterIntervalRef.current) {
      clearInterval(typewriterIntervalRef.current);
    }

    let currentIdx = 0;
    let currentAccumulated = "";
    setTranscribedText('');

    typewriterIntervalRef.current = setInterval(() => {
      if (currentIdx < text.length) {
        currentAccumulated += text.charAt(currentIdx);
        setTranscribedText(currentAccumulated);
        currentIdx++;
      } else {
        if (typewriterIntervalRef.current) {
          clearInterval(typewriterIntervalRef.current);
          typewriterIntervalRef.current = null;
        }
      }
    }, 20);
  };

  // Sinov triggеri (Demo triggers handler)
  const handleTriggerGesture = (code: string) => {
    const config = GESTURE_OVERLAYS.find(g => g.code === code) || GESTURE_OVERLAYS[0];
    const correspondingSign = gestures.find(s => s.id === code || s.title.toLowerCase() === code) || 
                              GESTURE_LIBRARY.find(s => s.id === code);
    
    if (correspondingSign) {
      setActiveSign(correspondingSign);
    }

    setWebcamFlash(true);
    setGlitchActive(true);
    setIsProcessing(true);
    setConfidence(Math.floor(94 + Math.random() * 5));

    let textToType = correspondingSign ? correspondingSign.title : (config.text.split(' / ')[1] || config.text);
    if (code === 'hello') textToType = "Salom! Bugun sizga qanday yordam bera olaman?";
    else if (code === 'thank_you') textToType = "Rahmat. Sizga yordam bera olganimdan xursandman.";
    else if (code === 'doctor') textToType = "Menga shifokor kerak.";
    else if (code === 'help') textToType = "Yordam kerak. Iltimos, menga yordam bering.";
    else if (code === 'emergency') textToType = "Diqqat! Favqulodda vaziyat yuz berdi.";
    else if (code === 'friend') textToType = "Siz bilan uchrashganimdan xursandman, do'stim.";
    else if (code === 'family') textToType = "Bugun oilam bilan uchrashaman.";

    typewriterText(textToType);
    
    setTimeout(() => {
      setWebcamFlash(false);
      setGlitchActive(false);
      setIsProcessing(false);
    }, 400);

    const now = new Date();
    const newLog: GestureHistoryItem = {
      id: Math.random().toString(),
      gestureName: correspondingSign ? correspondingSign.title : (config.text.split(' / ')[1] || config.text),
      confidence: 0.98,
      detectedAt: 'Hozirgina',
      category: code === 'emergency' || code === 'help' ? 'emergency' : 'basics',
      timestamp: now.toISOString()
    };
    setHistory(prev => [newLog, ...prev]);

    // Play sign video dynamically
    requestSignPlaybackQueue((correspondingSign ? correspondingSign.title : code).toLowerCase());
  };

  const handleCustomPhraseSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim()) return;
    requestSignPlaybackQueue(customPhrase);
  };

  const accessibleConf = getAccessibleConfidenceLabel(confidence);

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${highContrast ? 'contrast-125' : ''}`}>
      
      {/* Premium Large Card Mode Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-6 border-b border-on-surface/10">
        <button
          onClick={() => setActiveTab('sign-to-text')}
          className={`relative p-6 text-left border rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden group ${
            activeTab === 'sign-to-text'
              ? 'bg-surface-dim border-primary-accent shadow-[0_0_20px_rgba(197,108,57,0.1)]'
              : 'bg-surface border-on-surface/10 hover:border-primary-accent/50 hover:bg-surface-dim/50'
          }`}
        >
          {activeTab === 'sign-to-text' && (
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-accent/10 blur-[50px] -z-10 rounded-full" />
          )}
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl flex-shrink-0 ${activeTab === 'sign-to-text' ? 'bg-primary-accent/10 text-primary-accent' : 'bg-on-surface/5 text-on-surface-variant'}`}>
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`font-serif italic text-2xl mb-2 ${activeTab === 'sign-to-text' ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                🤟 Imo-ishora → Matn
              </h3>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed font-light pr-4">
                Kamera orqali imo-ishoralarni aniqlab matnga aylantiradi.
              </p>
              {activeTab === 'sign-to-text' && (
                <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-primary-accent">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-accent animate-pulse" />
                  Tarjimani boshlash
                </div>
              )}
            </div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('speech-to-sign')}
          className={`relative p-6 text-left border rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden group ${
            activeTab === 'speech-to-sign'
              ? 'bg-surface-dim border-primary-accent shadow-[0_0_20px_rgba(197,108,57,0.1)]'
              : 'bg-surface border-on-surface/10 hover:border-primary-accent/50 hover:bg-surface-dim/50'
          }`}
        >
          {activeTab === 'speech-to-sign' && (
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-accent/10 blur-[50px] -z-10 rounded-full" />
          )}
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl flex-shrink-0 ${activeTab === 'speech-to-sign' ? 'bg-primary-accent/10 text-primary-accent' : 'bg-on-surface/5 text-on-surface-variant'}`}>
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`font-serif italic text-2xl mb-2 ${activeTab === 'speech-to-sign' ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                🎤 Ovoz → Imo-ishora
              </h3>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed font-light pr-4">
                Nutqni imo-ishora videolari orqali tushuntiradi.
              </p>
              {activeTab === 'speech-to-sign' && (
                <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-primary-accent">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-accent animate-pulse" />
                  Tarjimani boshlash
                </div>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: SIGN TO TEXT (IMO-ISHORADAN MATNGA) */}
        {activeTab === 'sign-to-text' && (
          <motion.div
            key="sign-to-text"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-auto items-stretch"
          >
            {/* Left Box: Webcam skeleton or Demo simulator visualizer */}
            <div className="relative flex flex-col justify-between rounded-none overflow-hidden bg-surface-dim border border-on-surface/10 p-6 space-y-4">
              
              {/* Selector header — 3 rejim */}
              <div className="flex justify-between items-center border-b border-on-surface/10 pb-4">
                <span className="font-sans text-[10px] font-extrabold text-primary-accent uppercase tracking-widest">
                  Tarjima rejimi
                </span>

                <div className="bg-surface p-0.5 rounded-full flex gap-1 border border-on-surface/5">
                  <button
                    onClick={() => { setMode('record'); setCameraActive(false); }}
                    className={`px-3 py-1.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === 'record' ? 'bg-on-surface text-surface' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                    title="Video yozib tarjima qilish"
                  >
                    🎥 Jonli Yozish
                  </button>
                  <button
                    onClick={() => { setMode('upload'); setCameraActive(false); }}
                    className={`px-3 py-1.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === 'upload' ? 'bg-on-surface text-surface' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                    title="Tayyor video yuklash"
                  >
                    📁 Video Yuklash
                  </button>
                  <button
                    onClick={() => { setMode('live'); setCameraActive(true); }}
                    className={`px-3 py-1.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === 'live' ? 'bg-on-surface text-surface' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                    title="Jonli real-time tarjima (beta)"
                  >
                    ⚡ Jonli (Beta)
                  </button>
                  <button
                    onClick={() => { setMode('demo'); setCameraActive(false); }}
                    className={`px-3 py-1.5 rounded-full font-sans text-[9px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      mode === 'demo' ? 'bg-on-surface text-surface' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                    title="Shablon ishoralarni sinash"
                  >
                    🧪 Tajriba Rejimi
                  </button>
                </div>
              </div>

              {/* Dynamic Aspect-video Container */}
              <div className="aspect-video relative w-full bg-surface-container border border-on-surface/5 flex items-center justify-center overflow-hidden">
                {mode === 'live' ? (
                  cameraPermissionError ? (
                    <div className="absolute inset-0 flex flex-col justify-center items-center gap-4 bg-surface-dim text-center p-8 select-none overflow-y-auto">
                      <div className="p-4 bg-rose-500/10 rounded-full text-rose-500 border border-rose-500/15 text-sm font-bold">
                        ⚠️
                      </div>
                      <p className="font-serif italic text-base text-on-surface">Kameraga Ruxsat Berilmadi</p>
                      <p className="font-sans text-[11px] text-rose-600 max-w-xs font-semibold leading-relaxed">
                        {cameraPermissionError}
                      </p>

                      {/* Camera Diagnostic Dashboard */}
                      {cameraDiagnostic && (
                        <div className="w-full max-w-sm bg-black/5 border border-on-surface/10 p-4 space-y-2.5 text-left">
                          <p className="text-[10px] font-sans font-extrabold uppercase tracking-widest text-on-surface-variant mb-1">
                            🔍 Kamera Diagnostikasi
                          </p>
                          {[
                            { label: 'Camera API', ok: cameraDiagnostic.apiAvailable, text: cameraDiagnostic.apiAvailable ? 'Mavjud' : 'Mavjud emas' },
                            { label: 'Ruxsat', ok: cameraDiagnostic.permission === 'granted', text: cameraDiagnostic.permission === 'granted' ? 'Berilgan' : cameraDiagnostic.permission === 'denied' ? 'Rad etilgan' : cameraDiagnostic.permission === 'prompt' ? "So'rash kerak" : "Noma'lum" },
                            { label: 'HTTPS / Xavfsiz', ok: cameraDiagnostic.secureContext, text: cameraDiagnostic.secureContext ? 'Xavfsiz (HTTPS/Localhost)' : 'Xavfsiz emas (HTTP)' },
                            { label: 'WebRTC', ok: cameraDiagnostic.webrtcSupported, text: cameraDiagnostic.webrtcSupported ? "Qo'llab-quvvatlanadi" : "Qo'llab-quvvatlanmaydi" },
                          ].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-[11px] font-sans">
                              <span className="text-sm shrink-0">{item.ok ? '✅' : '❌'}</span>
                              <span className="font-bold text-on-surface">{item.label}:</span>
                              <span className="text-on-surface-variant">{item.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="text-[10px] text-on-surface-variant font-sans space-y-1.5 max-w-md bg-black/10 p-4 border border-on-surface/5 text-left leading-normal">
                        <p><strong>💡 Kamera sozlamalarini faollashtirish:</strong></p>
                        <ul className="list-disc pl-4 space-y-1">
                          <li>Manzil satridagi qulflash (lock 🔒) belgisini bosing.</li>
                          <li>Kamera sozlamasini <strong>"Ruxsat berish" (Allow)</strong> qiling.</li>
                          <li>Sahifani qayta yuklang. Sayt faqat <strong><code>http://localhost:3000</code></strong> orqali ochilganiga ishonch hosil qiling.</li>
                        </ul>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setMode('demo')}
                          className="px-4 py-2 bg-on-surface/10 hover:bg-on-surface/20 text-on-surface transition-colors cursor-pointer text-[9px] font-bold uppercase tracking-wider"
                        >
                          Taqdimot Rejimiga O'tish
                        </button>
                        <button
                          onClick={startCameraTracking}
                          className="px-4 py-2 bg-on-surface text-surface hover:bg-primary-accent hover:text-white transition-colors cursor-pointer text-[9px] font-bold uppercase tracking-wider"
                        >
                          Qayta Urinish
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Active Video Stream */}
                      <video 
                        ref={videoRef}
                        className="absolute opacity-0 pointer-events-none w-[1px] h-[1px]"
                        playsInline
                        muted
                      />
                      
                      {/* Skeletal Hands Canvas */}
                      <canvas
                        ref={canvasRef}
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          webcamFlash ? 'brightness-150 saturate-150 blur-[1px]' : ''
                        }`}
                        width={640}
                        height={480}
                      />
                      <div className="scan-line scan-line-anim" />

                      {/* Template Recording Overlay */}
                      {recordingStatus !== 'idle' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm z-20">
                          {recordingStatus === 'recording' && (
                            <>
                              <div className="w-20 h-20 rounded-full border-4 border-red-500 flex items-center justify-center mb-4 relative">
                                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                                <svg className="absolute inset-0 w-20 h-20 -rotate-90">
                                  <circle cx="40" cy="40" r="36"
                                    stroke="#ef4444" strokeWidth="4" fill="none"
                                    strokeDasharray={`${(recordingProgress.collected / recordingProgress.needed) * 226} 226`}
                                    className="transition-all duration-200"
                                  />
                                </svg>
                              </div>
                              <p className="text-white font-bold text-lg mb-1">YOZIB OLINYAPTI</p>
                              <p className="text-white/70 text-sm mb-1">"{recordingGestureWord}" ishorasini ko'rsating</p>
                              <p className="text-red-400 font-mono text-sm font-bold">
                                {recordingProgress.collected} / {recordingProgress.needed} kadr
                              </p>
                              <button
                                onClick={cancelTemplateRecording}
                                className="mt-4 px-4 py-2 text-xs text-white/60 border border-white/20 rounded hover:bg-white/10 transition"
                              >
                                Bekor qilish
                              </button>
                            </>
                          )}
                          {recordingStatus === 'saved' && (
                            <>
                              <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <p className="text-green-400 font-bold text-lg">SHABLON SAQLANDI!</p>
                              <p className="text-white/70 text-sm">"{recordingGestureWord}" endi taniladi</p>
                            </>
                          )}
                        </div>
                      )}

                      {/* Right aligned status panel over camera feed */}
                      <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                         <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md border border-white/10 rounded-lg">
                           <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                           <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">AI Faol</span>
                         </div>
                         {/* Hand detection indicator */}
                         <div className={`flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md border rounded-lg transition-all ${
                           handsDetected > 0
                             ? 'border-green-400/60 bg-green-900/30'
                             : 'border-red-400/40 bg-red-900/20'
                         }`}>
                           <span className={`h-2 w-2 rounded-full ${handsDetected > 0 ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                           <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">
                             {handsDetected > 0 ? `${handsDetected} QO'L ANIQLANDI` : "QO'L KO'RINMAYDI"}
                           </span>
                         </div>
                         {handsDetected > 0 && (
                           <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md border border-white/10 rounded-lg">
                             <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">21 nuqta kuzatilmoqda</span>
                           </div>
                         )}
                      </div>

                      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 bg-surface-dim border border-on-surface/10 select-none">
                        <span className={`h-1.5 w-1.5 rounded-full ${wsStatus === "connected" ? "bg-green-500 animate-pulse" : "bg-red-500 animate-pulse"}`} />
                        <span className="text-[10px] font-sans uppercase font-bold text-on-surface">
                          {wsStatus === "connected" ? "JONLI ANIQTLASH FAOL" : "WS ULANMOQDA..."}
                        </span>
                      </div>
                    </>
                  )
                ) : mode === 'record' ? (
                  // ── VIDEO YOZISH REJIMI ──────────────────────────────────
                  <div className="absolute inset-0 bg-black flex flex-col items-center justify-center">
                    {/* Camera preview for recording */}
                    <video
                      ref={recordPreviewRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />

                    {/* Dark overlay when not recording */}
                    {!videoRecording && !videoAnalyzing && !(videoResult && videoResult.translations?.length > 0) && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-4 p-8">
                        <div className="p-4 bg-white/5 rounded-full border border-white/10">
                          <svg className="w-10 h-10 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                          </svg>
                        </div>
                        <p className="font-serif italic text-white/80 text-base">Kamerani yoqing va ishorani yozing</p>
                        <p className="font-sans text-xs text-white/40 text-center max-w-xs leading-relaxed">
                          Tugmani bosib, ishora qiling. Tugatgach yana bosing — AI tahlil qiladi.
                        </p>
                        <button
                          onClick={startVideoRecording}
                          className="mt-2 flex items-center gap-3 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors cursor-pointer rounded-full"
                        >
                          <span className="w-3 h-3 rounded-full bg-white animate-pulse" />
                          Yozishni Boshlash
                        </button>
                      </div>
                    )}

                    {/* Recording active overlay */}
                    {videoRecording && (
                      <div className="absolute inset-0 pointer-events-none">
                        {/* Red border pulse */}
                        <div className="absolute inset-0 border-4 border-red-500 animate-pulse rounded-none" />
                        {/* Timer + stop button */}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6 flex items-center justify-between pointer-events-auto">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                            <span className="font-mono font-bold text-white text-lg">
                              {String(Math.floor(videoRecordingSecs / 60)).padStart(2, '0')}:{String(videoRecordingSecs % 60).padStart(2, '0')}
                            </span>
                          </div>
                          <button
                            onClick={stopVideoRecording}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white text-black font-bold text-sm hover:bg-gray-100 transition-colors cursor-pointer rounded-full"
                          >
                            <span className="w-3 h-3 rounded bg-black" />
                            To'xtatish
                          </button>
                        </div>
                        {/* Top-left REC badge */}
                        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 bg-red-500/90 rounded-full">
                          <span className="w-2 h-2 rounded-full bg-white animate-ping absolute" />
                          <span className="w-2 h-2 rounded-full bg-white relative" />
                          <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest ml-1">REC</span>
                        </div>
                      </div>
                    )}

                    {/* Analyzing overlay */}
                    {videoAnalyzing && (
                      <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4">
                        <div className="relative w-16 h-16">
                          <div className="absolute inset-0 border-4 border-primary-accent/20 rounded-full" />
                          <div className="absolute inset-0 border-4 border-t-primary-accent rounded-full animate-spin" />
                        </div>
                        <p className="font-serif italic text-white text-base">AI tahlil qilmoqda…</p>
                        <p className="font-sans text-xs text-white/50">MediaPipe landmark extraction + DTW matching</p>
                      </div>
                    )}

                    {/* Result overlay */}
                    {!videoRecording && !videoAnalyzing && videoResult && (
                      <div className="absolute inset-0 bg-black/85 overflow-y-auto flex flex-col">
                        <AnalysisResult
                          result={videoResult}
                          blobUrl={analysisBlobUrl}
                          feedbackOpen={feedbackOpen}
                          feedbackCorrection={feedbackCorrection}
                          feedbackSubmitted={feedbackSubmitted}
                          onFeedbackToggle={() => { setFeedbackOpen(v => !v); setFeedbackSubmitted(false); }}
                          onFeedbackChange={setFeedbackCorrection}
                          onFeedbackSubmit={submitFeedback}
                          onReset={() => { setVideoResult(null); startVideoRecording(); }}
                          resetLabel="Qaytadan Yozish"
                          dark
                        />
                      </div>
                    )}
                  </div>

                ) : mode === 'upload' ? (
                  // ── VIDEO YUKLASH REJIMI ─────────────────────────────────
                  <div className="absolute inset-0 bg-surface-dim flex flex-col items-center justify-center p-8 gap-5">
                    {!uploadAnalyzing && !uploadResult && (
                      <>
                        <label
                          htmlFor="video-upload-input"
                          className="group flex flex-col items-center justify-center gap-4 w-full max-w-sm py-10 border-2 border-dashed border-on-surface/20 hover:border-primary-accent/60 bg-surface/40 hover:bg-primary-accent/5 transition-all cursor-pointer rounded-lg"
                        >
                          <div className="p-4 bg-primary-accent/10 rounded-full border border-primary-accent/15 group-hover:bg-primary-accent/20 transition-all">
                            <svg className="w-8 h-8 text-primary-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                          </div>
                          <div className="text-center">
                            <p className="font-serif italic text-on-surface text-base">Video faylni tanlang</p>
                            <p className="font-sans text-xs text-on-surface-variant mt-1">MP4, WebM, MOV — maks 100MB</p>
                          </div>
                          <span className="px-4 py-2 bg-primary-accent/10 border border-primary-accent/20 text-primary-accent font-bold text-xs tracking-wider rounded-full">
                            Faylni Tanlash
                          </span>
                        </label>
                        <input
                          id="video-upload-input"
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={handleVideoUpload}
                        />
                      </>
                    )}

                    {uploadAnalyzing && (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative w-16 h-16">
                          <div className="absolute inset-0 border-4 border-primary-accent/20 rounded-full" />
                          <div className="absolute inset-0 border-4 border-t-primary-accent rounded-full animate-spin" />
                        </div>
                        <p className="font-serif italic text-on-surface text-base">Video tahlil qilinmoqda…</p>
                        <p className="font-sans text-xs text-on-surface-variant">DTW + MediaPipe pipeline ishlamoqda</p>
                      </div>
                    )}

                    {!uploadAnalyzing && uploadResult && (
                      <AnalysisResult
                        result={uploadResult}
                        blobUrl={analysisBlobUrl}
                        feedbackOpen={feedbackOpen}
                        feedbackCorrection={feedbackCorrection}
                        feedbackSubmitted={feedbackSubmitted}
                        onFeedbackToggle={() => { setFeedbackOpen(v => !v); setFeedbackSubmitted(false); }}
                        onFeedbackChange={setFeedbackCorrection}
                        onFeedbackSubmit={submitFeedback}
                        onReset={() => setUploadResult(null)}
                        resetLabel="Boshqa Video Yuklash"
                        dark={false}
                      />
                    )}
                  </div>

                ) : (
                  // ── DEMO REJIMI ──────────────────────────────────────────
                  <div className="absolute inset-0 bg-surface-dim flex flex-col justify-center items-center text-center p-8 select-none">

                    {/* Futuristic nodes canvas rendering mock skeletal nodes */}
                    <div className="w-full h-full absolute inset-0 opacity-10 flex items-center justify-center">
                      <svg className="w-full h-full">
                        {demoDots.map((dot, idx) => (
                          <circle key={idx} cx={dot.x} cy={dot.y} r={4} fill="#C56C39" />
                        ))}
                      </svg>
                    </div>

                    <div className="relative p-4 bg-primary-accent/10 rounded-full text-primary-accent border border-primary-accent/15 mb-2">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>

                    <p className="font-serif italic text-lg text-on-surface">🧪 Demo Rejimi Faol</p>
                    <p className="font-sans text-xs text-on-surface-variant max-w-sm font-light mt-1 leading-relaxed">
                      AI ishlash uslubini tezkor sinash uchun pastdagi tayyor ishoralarni bosing. Harakatlar skelet kordinatalari orqali zudlikda tarjima qilinadi.
                    </p>

                    {/* Left aligned status panel simulation over demo feed */}
                    <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
                       <div className="flex items-center gap-2 px-3 py-1.5 bg-black/10 backdrop-blur-sm border border-on-surface/5 rounded-lg">
                         <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                         <span className="text-[10px] font-mono font-bold text-on-surface uppercase tracking-widest">AI Faol</span>
                       </div>
                       <div className="flex items-center gap-2 px-3 py-1.5 bg-black/10 backdrop-blur-sm border border-on-surface/5 rounded-lg">
                         <span className="h-2 w-2 rounded-full bg-blue-500" />
                         <span className="text-[10px] font-mono font-bold text-on-surface uppercase tracking-widest">Simulyatsiya (Demo)</span>
                       </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Demo Mode Action triggers rendered inside Card panel directly to avoid "fake" feeling */}
              {mode === 'demo' && (
                <div className="border border-on-surface/5 bg-surface/50 p-4 space-y-4">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-on-surface-variant uppercase tracking-wider">
                    <Info className="w-3.5 h-3.5 text-primary-accent" />
                    <span>Demo Kategoriyalari:</span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-on-surface/60 uppercase w-20">👋 Salomlashuv:</span>
                      <div className="flex gap-2 flex-wrap">
                        {['hello', 'thank_you'].map(keyword => (
                          <button key={keyword} onClick={() => handleTriggerGesture(keyword)} className="text-[9px] font-sans px-3 py-1.5 bg-surface hover:bg-on-surface hover:text-surface rounded-md text-on-surface transition-all cursor-pointer border border-on-surface/15 uppercase tracking-widest font-extrabold active:scale-95">
                            {keyword === 'hello' ? 'Salom' : 'Rahmat'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-on-surface/60 uppercase w-20">🏥 Tibbiyot:</span>
                      <div className="flex gap-2 flex-wrap">
                        {['doctor'].map(keyword => (
                          <button key={keyword} onClick={() => handleTriggerGesture(keyword)} className="text-[9px] font-sans px-3 py-1.5 bg-surface hover:bg-on-surface hover:text-surface rounded-md text-on-surface transition-all cursor-pointer border border-on-surface/15 uppercase tracking-widest font-extrabold active:scale-95">
                            Shifokor
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-on-surface/60 uppercase w-20">🆘 Favqulodda:</span>
                      <div className="flex gap-2 flex-wrap">
                        {['help', 'emergency'].map(keyword => (
                          <button key={keyword} onClick={() => handleTriggerGesture(keyword)} className="text-[9px] font-sans px-3 py-1.5 bg-surface hover:bg-on-surface hover:text-surface rounded-md text-on-surface transition-all cursor-pointer border border-on-surface/15 uppercase tracking-widest font-extrabold active:scale-95">
                            {keyword === 'help' ? 'Yordam' : 'Xavf'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-on-surface/60 uppercase w-20">❤️ Kundalik:</span>
                      <div className="flex gap-2 flex-wrap">
                        {['friend', 'family'].map(keyword => (
                          <button key={keyword} onClick={() => handleTriggerGesture(keyword)} className="text-[9px] font-sans px-3 py-1.5 bg-surface hover:bg-on-surface hover:text-surface rounded-md text-on-surface transition-all cursor-pointer border border-on-surface/15 uppercase tracking-widest font-extrabold active:scale-95">
                            {keyword === 'friend' ? "Do'st" : 'Oila'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status footer for live mode */}
              {mode === 'live' && (
                <div className="flex justify-between items-center bg-surface border border-on-surface/5 p-3 rounded-none">
                  <div className="flex items-center gap-2 text-[10px] font-sans">
                    <span className="font-bold text-on-surface">Kamera statusi:</span>
                    <span className="text-on-surface-variant uppercase font-mono">Faol (Skelet Mesh oqimi)</span>
                  </div>
                  <button
                    onClick={() => setCameraActive(false)}
                    className="text-[9px] font-sans font-bold uppercase tracking-widest text-red-600 bg-red-500/5 border border-red-500/10 px-3 py-1.5"
                  >
                    Kamerani O'chirish
                  </button>
                </div>
              )}
            </div>

            {/* Right Box: Accessible Translation Subtitle Subtitles */}
            <div className="flex flex-col justify-between rounded-none bg-surface-dim border border-on-surface/10 p-8 space-y-6">
              
              {/* Dialogue Header with Accessible Confidence Pill */}
              <div className="flex justify-between items-center border-b border-on-surface/10 pb-4">
                <span className="font-sans text-[10px] font-extrabold text-primary-accent uppercase tracking-widest">
                  AI Jonli Tarjima Subtitrlari
                </span>
                
                {/* Clean Indicator instead of obscure percentage */}
                <div className={`px-3 py-1 text-[9px] font-sans font-extrabold uppercase tracking-widest rounded-none ${accessibleConf.color}`}>
                  {accessibleConf.label}
                </div>
              </div>

              {/* Huge Subtitle Display Area for accessible reading */}
              <div className="flex-grow flex items-center justify-center min-h-[160px] py-4">
                <p 
                  className={`font-serif italic text-3xl md:text-4xl text-on-surface leading-snug tracking-tight typing-cursor text-center select-text whitespace-pre-wrap ${
                    highContrast ? 'font-bold' : 'font-light'
                  }`}
                  style={{ fontSize: `${textSize}%` }}
                >
                  "{transcribedText}"
                </p>
              </div>

              {/* Developer Debug Panel (V1 Action Recognition) */}
              <div className="border border-on-surface/10 bg-on-surface/5 p-4 flex flex-col gap-3 font-mono text-[10px] uppercase text-on-surface-variant">
                <div className="flex justify-between items-center border-b border-on-surface/5 pb-2">
                  <span className="font-bold text-primary-accent">Developer Panel</span>
                  <span className="bg-red-500/10 text-red-500 px-2 py-0.5 font-bold border border-red-500/20">DEV MODE</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>Qo'l topildi:</span><span className={isProcessing ? "text-green-500" : "text-red-500"}>{isProcessing ? "Ha (Faol)" : "Kutilmoqda"}</span></div>
                    <div className="flex justify-between"><span>Landmarks:</span><span>{isProcessing ? "21 / 21" : "0 / 21"}</span></div>
                    <div className="flex justify-between"><span>Frame buffer:</span><span className="text-yellow-600">{bufferingProgress.collected} / {bufferingProgress.needed}</span></div>
                    <div className="flex justify-between"><span>Confidence:</span><span>{confidence}%</span></div>
                  </div>
                  
                  <div className="space-y-1 border-l border-on-surface/10 pl-4">
                    <span className="block mb-1 font-bold">Top-3 Predictions:</span>
                    {top3Predictions.length > 0 ? top3Predictions.map((pred, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="truncate pr-2">{idx + 1}. {pred.word}</span>
                        <span className={idx === 0 && pred.confidence > 0.7 ? "text-green-500 font-bold" : ""}>
                          {Math.round(pred.confidence * 100)}%
                        </span>
                      </div>
                    )) : (
                      <div className="text-on-surface/50 italic">Hali topilmadi</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Gesture Template Recording Panel */}
              {mode === 'live' && wsStatus === 'connected' && (
                <div className="border border-primary-accent/20 bg-primary-accent/5 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-primary-accent/15 pb-2">
                    <span className="text-[10px] font-mono font-bold text-primary-accent uppercase tracking-widest">
                      📹 Shablon Yozish (AI O'rganish)
                    </span>
                    {recordingStatus === 'recording' && (
                      <span className="flex items-center gap-1 text-[9px] text-red-400 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        YOZILMOQDA {recordingProgress.collected}/{recordingProgress.needed}
                      </span>
                    )}
                    {recordingStatus === 'saved' && (
                      <span className="text-[9px] text-green-400 font-bold">✓ SAQLANDI</span>
                    )}
                  </div>
                  <p className="text-[9px] text-on-surface-variant font-sans leading-relaxed">
                    Lug'atdagi ishoraning shabloini kamera orqali yozing. Kamera sizning qo'l harakatlaringizni 30 kadr sifatida saqlaydi va keyin shu ishora taniladi.
                  </p>
                  <div className="flex flex-col gap-2">
                    <GestureRecordSelector
                      onRecord={startTemplateRecording}
                      disabled={recordingStatus === 'recording'}
                      apiUrl={apiUrl}
                    />
                    {recordingStatus === 'recording' && (
                      <button
                        onClick={cancelTemplateRecording}
                        className="text-[9px] font-mono font-bold uppercase text-red-400 border border-red-400/20 px-3 py-1.5 hover:bg-red-500/10 transition"
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Translation History Log Section */}
              <div className="border-t border-on-surface/10 pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Languages className="w-3.5 h-3.5 text-on-surface-variant" />
                    <span className="text-[10px] font-sans font-bold text-on-surface uppercase tracking-widest">Tarjima tarixi</span>
                  </div>
                  {history.length > 0 && (
                    <button
                      onClick={() => setHistory([])}
                      className="text-[9px] font-sans font-extrabold uppercase tracking-widest text-red-600 hover:underline cursor-pointer"
                    >
                      Jurnalni tozalash
                    </button>
                  )}
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 max-w-full scrollbar-hide">
                  {history.length > 0 ? (
                    history.slice(0, 5).map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => handleTriggerGesture(item.gestureName.toLowerCase())}
                        className="bg-surface hover:bg-on-surface/5 border border-on-surface/10 px-4 py-2 whitespace-nowrap text-xs font-serif italic text-on-surface flex items-center gap-2 shrink-0 cursor-pointer select-none"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-accent" />
                        <span>{item.gestureName}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] font-sans text-on-surface-variant uppercase tracking-widest font-light py-2">
                      Hozircha tarjimalar jurnali bo'sh
                    </p>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 2: SPEECH TO SIGN (OVOZDAN IMO-ISHORAGA) */}
        {activeTab === 'speech-to-sign' && (
          <motion.div
            key="speech-to-sign"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-auto items-stretch"
          >
            {/* Left Box: Giant Sign Video Player */}
            <div className="relative rounded-none overflow-hidden bg-surface-dim border border-on-surface/10 p-6 flex flex-col justify-between space-y-4">
              
              <div className="flex justify-between items-center border-b border-on-surface/10 pb-4">
                <span className="font-sans text-[10px] font-extrabold text-primary-accent uppercase tracking-widest">
                  Katta Imo-ishora pleyeri
                </span>
                
                <span className="bg-surface px-3 py-1 text-[9px] font-mono font-bold border border-on-surface/10 text-on-surface uppercase tracking-wider select-none">
                  Reference Player
                </span>
              </div>

              {/* Large, high quality video queue player */}
              <div className="aspect-video relative w-full bg-[#070d1a] border border-on-surface/5 flex items-center justify-center overflow-hidden">
                {(() => {
                  const currentItem = isPlayingQueue ? videoQueue[currentQueueIndex] : null;
                  const isLetterItem = currentItem?.type === 'letter';
                  const currentVideoUrl = currentItem?.video_url || (!isPlayingQueue ? activeSign?.videoUrl : null);

                  // Fingerspelling: render vector hand illustration for letter items IF no video exists
                  if (isLetterItem && isPlayingQueue && !currentVideoUrl) {
                    return <FingerspellingHandIllustration letter={currentItem.letter} />;
                  }

                  return currentVideoUrl ? (
                    <>
                      <video
                        key={`${currentVideoUrl}-${currentQueueIndex}`}
                        ref={videoPlayerRef}
                        src={currentVideoUrl}
                        onEnded={handleVideoEnded}
                        className="absolute inset-0 w-full h-full object-cover"
                        controls={!isPlayingQueue}
                        autoPlay={isPlayingQueue}
                        loop={!isPlayingQueue}
                        muted
                      />
                      
                      {/* Hidden programmatic preloader pointer */}
                      {isPlayingQueue && currentQueueIndex + 1 < videoQueue.length && videoQueue[currentQueueIndex + 1]?.video_url && (
                        <video
                          src={videoQueue[currentQueueIndex + 1].video_url}
                          className="hidden"
                          preload="auto"
                          muted
                        />
                      )}
                    </>
                  ) : (
                    // Cinematic static fallback image
                    <img 
                      alt="Sign demonstration cover" 
                      className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale"
                      src={activeSign.imagePlaceholder}
                    />
                  );
                })()}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                {/* Subtitle text overlay inside the video player */}
                <div className="absolute bottom-4 left-6 right-6 z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 bg-black/60 backdrop-blur-md border border-white/10 p-2.5 px-4">
                    <div className="w-2 h-2 rounded-full bg-primary-accent animate-pulse" />
                    <span className="font-serif italic text-xs text-white">
                      {isPlayingQueue && videoQueue[currentQueueIndex]
                        ? videoQueue[currentQueueIndex].type === 'letter'
                          ? `Matn: "${videoQueue[currentQueueIndex].originalPhrase}" → Harf: ${videoQueue[currentQueueIndex].letter} (${currentQueueIndex + 1}/${videoQueue.length})`
                          : `Matn: "${videoQueue[currentQueueIndex].originalPhrase}" → So'z: ${videoQueue[currentQueueIndex].word.toUpperCase()} (${currentQueueIndex + 1}/${videoQueue.length})`
                        : `Tanlangan: "${activeSign.title}"`
                      }
                    </span>
                  </div>

                  {isPlayingQueue && (
                    <div className="px-3 py-1 bg-primary-accent text-white font-sans text-[8px] font-extrabold uppercase tracking-widest shadow-md">
                      KETMA-KET IJRO
                    </div>
                  )}
                </div>
              </div>

              {/* Subtitles played text notice */}
              <div className="bg-surface p-4 border border-on-surface/5 text-center min-h-[44px] flex items-center justify-center">
                {queueMessage ? (
                  <p className="font-sans text-xs font-semibold text-rose-600 uppercase tracking-widest animate-pulse">
                    ⚠️ {queueMessage}
                  </p>
                ) : isPlayingQueue && videoQueue[currentQueueIndex] ? (
                  <p className="font-serif italic text-base text-on-surface">
                    {videoQueue[currentQueueIndex].type === 'letter'
                      ? <>Harflab ko'rsatilmoqda: <strong className="text-primary-accent font-bold uppercase not-italic">"{videoQueue[currentQueueIndex].originalPhrase}"</strong> → <span className="text-primary-accent font-mono text-xl font-black">{videoQueue[currentQueueIndex].letter}</span></>
                      : <>Hozirgi so'z ishorasi: <strong className="text-primary-accent font-bold uppercase not-italic">"{videoQueue[currentQueueIndex].word}"</strong></>
                    }
                  </p>
                ) : (
                  <p className="font-sans text-[10px] text-on-surface-variant uppercase tracking-widest font-light">
                    Kamera videolari ijro etishga tayyor. Ovozli yozishni yoki matn yuborishni bosing.
                  </p>
                )}
              </div>

            </div>

            {/* Right Box: Speech Recording STT Input */}
            <div className="flex flex-col justify-between rounded-none bg-surface-dim border border-on-surface/10 p-8 space-y-6">
              
              <div className="flex justify-between items-center border-b border-on-surface/10 pb-4">
                <span className="font-sans text-[10px] font-extrabold text-primary-accent uppercase tracking-widest">
                  Ovozli va matnli qidiruv
                </span>
                <span className="font-sans text-[9px] font-bold text-on-surface-variant uppercase tracking-wide">
                  O'zbek Tili (Uzbek)
                </span>
              </div>

              {/* Mic permission warning container */}
              {micPermissionError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs p-4 rounded-none space-y-2 select-none text-left">
                  <p className="font-serif italic font-bold">⚠️ Mikrofonga Ruxsat Berilmadi</p>
                  <p className="font-sans text-[11px] text-rose-600 font-semibold leading-relaxed">
                    {micPermissionError}
                  </p>
                  <div className="text-[10px] text-on-surface-variant font-sans space-y-1 bg-black/10 p-3 border border-on-surface/5 rounded-none leading-normal">
                    <p><strong>💡 Mikrofonni faollashtirish yoʻriqnomasi:</strong></p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Manzil satridagi qulflash (lock 🔒) belgisini bosing.</li>
                      <li>Mikrofon sozlamasini <strong>"Ruxsat berish" (Allow)</strong> qiling.</li>
                      <li>Sahifani yangilang. Platformani faqat <strong><code>http://localhost:3000</code></strong> manzili orqali oching.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Pulsing Circular Microphone Segment */}
              <div className="flex flex-col items-center justify-center space-y-4 py-4 flex-grow">
                <div className="relative">
                  {audioRecording && (
                    <div className="absolute -inset-4 bg-primary-accent/15 rounded-full blur-md ai-pulse-ring pointer-events-none" />
                  )}
                  <button 
                    onClick={toggleSpeechRecording}
                    className={`relative w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-lg transition-all scale-100 active:scale-95 duration-100 cursor-pointer ${
                      audioRecording 
                        ? 'bg-red-600 text-white animate-pulse' 
                        : 'bg-on-surface text-surface'
                    }`}
                  >
                    {audioRecording ? (
                      <MicOff className="w-8 h-8 animate-pulse" />
                    ) : (
                      <Mic className="w-8 h-8" />
                    )}
                  </button>
                </div>

                <div className="text-center">
                  <p className="font-serif italic text-base text-on-surface">
                    {audioRecording ? "Ovozli qidiruv yozilmoqda..." : "Ovozli Qidiruv"}
                  </p>
                  <p className="font-sans text-[10px] text-on-surface-variant uppercase tracking-widest font-light mt-1">
                    {audioRecording ? "Tugatish uchun mikrofonni qayta bosing" : "Mikrofonni bosib gapiring (masalan: shifokor)"}
                  </p>
                </div>
              </div>

              {/* Text lookup fallback form */}
              <div className="border-t border-on-surface/10 pt-6 space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-on-surface-variant" />
                  <span className="text-[10px] font-sans font-bold text-on-surface uppercase tracking-widest">Matnli tarjima qilish paneli</span>
                </div>
                
                <form onSubmit={handleCustomPhraseSubmit} className="flex gap-2 w-full">
                  <input 
                    type="text"
                    className="flex-grow h-11 bg-surface border border-on-surface/15 text-xs font-sans text-on-surface rounded-none px-4 outline-none focus:border-on-surface focus:ring-1 focus:ring-on-surface font-light placeholder:text-on-surface-variant/40 transition-all uppercase tracking-wider"
                    placeholder="Gap yoki so'z kiriting..."
                    value={customPhrase}
                    onChange={(e) => setCustomPhrase(e.target.value)}
                  />
                  <button 
                    type="submit"
                    className="h-11 px-5 rounded-none bg-on-surface hover:bg-transparent hover:text-on-surface border border-on-surface text-surface flex items-center justify-center font-sans font-bold text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Tarjima qilish
                  </button>
                </form>
              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
