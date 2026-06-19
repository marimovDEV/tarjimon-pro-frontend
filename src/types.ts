/**
 * Shared Type Definitions for SignAI
 */

export interface DeviceSettings {
  camera: string;
  microphone: string;
  highContrast: boolean;
  screenReader: boolean;
  textSize: number; // percentage (e.g. 80, 100, 120, 150)
  theme: 'dark' | 'light';
}

export interface GestureHistoryItem {
  id: string;
  gestureName: string;
  confidence: number;
  detectedAt: string; // duration ago, e.g. "Just now", "2m ago"
  category: string;
  timestamp: string; // for physical sorting if needed
}

export interface SignGesture {
  id: string;
  title: string;
  category: string;
  isVerified: boolean;
  isEssential?: boolean;
  imagePlaceholder: string; // hotlink src
  description: string;
  videoUrl?: string; // fallback sign video src
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  motionDescription?: string;
  exampleSentence?: string;
  hasVideo?: boolean;
  hasThumbnail?: boolean;
  aiTrained?: boolean;
  source?: 'pdf' | 'video' | 'community';
  gestureType?: 'word' | 'alphabet' | 'number' | 'phrase';
}
