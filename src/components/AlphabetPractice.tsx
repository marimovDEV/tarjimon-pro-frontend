import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, X, CheckCircle2, RefreshCw } from 'lucide-react';
import { SignGesture } from '../types';

interface AlphabetPracticeProps {
  practiceLetter: SignGesture;
  onClose: () => void;
}

export default function AlphabetPractice({ practiceLetter, onClose }: AlphabetPracticeProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [resultStatus, setResultStatus] = useState<'waiting' | 'success' | 'error'>('waiting');
  const [feedback, setFeedback] = useState<string>("Qo'lingizni kameraga ko'rsating");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  
  const lastSendTimeRef = useRef<number>(0);
  const latestMediaPipeResultsRef = useRef<any>(null);

  // Initialize WebSocket
  useEffect(() => {
    console.log("Alphabet WebSocket ulanmoqda...");
    const ws = new WebSocket("ws://localhost:8000/ws/translate/");
    wsRef.current = ws;

    ws.onopen = () => console.log("Alphabet WS ulandi");
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "alphabet_detected") {
        if (data.letter === practiceLetter.title) {
          if (data.confidence > 0.6) {
            setResultStatus('success');
            setFeedback(`Barakalla! Bu aniq "${data.letter}" harfi.`);
            setIsAnalyzing(false);
          } else {
            setFeedback("Yaxshi, lekin ishonch pastroq. Yana bir bor aniqroq ko'rsating.");
          }
        } else if (data.letter !== "?") {
          setResultStatus('error');
          setFeedback(`Xato. Siz "${data.letter}" harfini ko'rsatyapsiz.`);
        } else {
          setResultStatus('waiting');
          setFeedback(data.message || "Qo'l holati aniq emas.");
        }
      }
    };

    ws.onerror = (err) => console.error("WS Xatolik:", err);
    ws.onclose = () => console.log("WS Uzildi");

    return () => {
      ws.close();
    };
  }, [practiceLetter.title]);

  // Handle MediaPipe Results
  const onMediaPipeResults = useCallback((results: any) => {
    latestMediaPipeResultsRef.current = results;
  }, []);

  // Setup MediaPipe & Camera
  useEffect(() => {
    let animationFrameId: number;
    let isActive = true;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraActive(true);
        }

        // Initialize MediaPipe Hands from window
        const hands = new (window as any).Hands({
          locateFile: (file: string) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });
        
        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 0,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        hands.onResults(onMediaPipeResults);

        // Render loop
        const renderLoop = async () => {
          if (!isActive) return;

          const video = videoRef.current;
          const canvas = canvasRef.current;

          if (video && canvas && video.readyState >= 2) {
            // Process MediaPipe
            await hands.send({ image: video });

            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.save();
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              
              // Draw video
              ctx.translate(canvas.width, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

              // Draw landmarks
              const results = latestMediaPipeResultsRef.current;
              if (results && results.multiHandLandmarks) {
                for (const landmarks of results.multiHandLandmarks) {
                  (window as any).drawConnectors(ctx, landmarks, (window as any).HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
                  (window as any).drawLandmarks(ctx, landmarks, { color: '#FF0000', lineWidth: 1, radius: 2 });
                }

                // Prepare and send data if analyzing
                if (isAnalyzing) {
                  const now = Date.now();
                  if (now - lastSendTimeRef.current > 200) { // Send 5 frames per second for static gestures
                    lastSendTimeRef.current = now;
                    
                    let leftHand = new Array(21 * 3).fill(0);
                    let rightHand = new Array(21 * 3).fill(0);
                    
                    for (let idx = 0; idx < results.multiHandLandmarks.length; idx++) {
                      const landmarks = results.multiHandLandmarks[idx];
                      let handedness = "Right";
                      if (results.multiHandedness && results.multiHandedness[idx] && results.multiHandedness[idx].classification[0]) {
                        handedness = results.multiHandedness[idx].classification[0].label;
                      }
                      
                      const coords: number[] = [];
                      for (const pt of landmarks) {
                        coords.push(pt.x || 0, pt.y || 0, pt.z || 0);
                      }
                      
                      if (handedness === "Left") leftHand = coords;
                      else rightHand = coords;
                    }
                    
                    const combinedFeatures = [...leftHand, ...rightHand];
                    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                      wsRef.current.send(JSON.stringify({
                        type: "landmarks",
                        mode: "alphabet",
                        landmarks: combinedFeatures
                      }));
                    }
                  }
                }
              }
              ctx.restore();
            }
          }
          animationFrameId = requestAnimationFrame(renderLoop);
        };
        
        renderLoop();
        
      } catch (err) {
        console.error("Camera error:", err);
      }
    };

    startCamera();

    return () => {
      isActive = false;
      cancelAnimationFrame(animationFrameId);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onMediaPipeResults, isAnalyzing]);

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      className="fixed inset-0 z-[60] bg-black flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-surface-container-highest border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-500 flex items-center justify-center">
            <Camera className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h3 className="font-serif italic text-xl text-white">AI Alifbo Mashqi</h3>
            <p className="font-mono text-xs text-blue-400 uppercase tracking-widest mt-1">Neyron tarmoq ulangan</p>
          </div>
        </div>
        <button onClick={onClose} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors cursor-pointer border border-white/10">
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Main view */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Camera Feed */}
        <div className="w-full md:w-2/3 h-full relative bg-surface-container-lowest overflow-hidden flex items-center justify-center">
          {!cameraActive && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-accent"></div>
            </div>
          )}
          
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas ref={canvasRef} width={640} height={480} className="w-full h-full object-contain" />
          
          {/* Scanning overlay */}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-blue-500/5 backdrop-blur-[1px] pointer-events-none">
              <div className="absolute top-1/2 left-0 w-full h-[2px] bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,1)] animate-pulse" />
            </div>
          )}
          
          {/* Feedback Overlay */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-black/80 border border-white/20 backdrop-blur-md">
            <p className={`font-bold ${resultStatus === 'success' ? 'text-green-400' : resultStatus === 'error' ? 'text-red-400' : 'text-white'}`}>
              {feedback}
            </p>
          </div>
        </div>

        {/* Task Sidebar */}
        <div className="w-full md:w-1/3 h-full bg-surface-container-highest border-l border-white/10 p-8 flex flex-col">
          <div className="text-center mb-12 mt-8">
            <p className="font-mono text-sm text-on-surface-variant uppercase tracking-[0.2em] mb-4">Shu harfni ko'rsating:</p>
            <div className="w-48 h-48 mx-auto bg-surface-container-lowest rounded-[40px] border border-white/5 flex items-center justify-center shadow-2xl relative overflow-hidden">
              <span className="text-8xl font-serif italic text-white drop-shadow-2xl">{practiceLetter.title}</span>
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-transparent pointer-events-none" />
            </div>
          </div>

          <div className="bg-surface-container rounded-2xl p-6 border border-white/5 mb-auto">
            <h4 className="font-bold text-sm uppercase tracking-widest text-white mb-2">Qanday bajariladi?</h4>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
              Kameraga qarab qo'lingiz bilan "{practiceLetter.title}" harfini ko'rsating. Tugmani bosgach, AI modelingiz ishorangizni avtomatik tekshiradi.
            </p>
            <img src={practiceLetter.imagePlaceholder} className="w-full h-32 object-cover rounded-xl opacity-60" alt="Hint" />
          </div>

          <button 
            onClick={() => {
              if (resultStatus === 'success') {
                onClose();
              } else {
                setIsAnalyzing(!isAnalyzing);
                setResultStatus('waiting');
                setFeedback("Qo'lingizni ko'rsating...");
              }
            }}
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-3 mt-8 cursor-pointer ${
              resultStatus === 'success' ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-500/20' :
              isAnalyzing 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                : 'bg-primary-accent hover:bg-primary-accent/90 text-white border border-white/10 shadow-[0_0_30px_rgba(37,99,235,0.2)]'
            }`}
          >
            {resultStatus === 'success' ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Ajoyib! Yopish</span>
              </>
            ) : isAnalyzing ? (
              <>
                <X className="w-5 h-5" />
                <span>To'xtatish</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                <span>AI Tekshiruvni Boshlash</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
