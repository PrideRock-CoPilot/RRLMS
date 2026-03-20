/**
 * Breadcrumbs: src > app > components > Splash
 * Purpose: Render the Splash UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useState, useEffect } from 'react';

interface SplashProps {
  /**
   * Duration in milliseconds to show the splash screen
   * @default 2800
   */
  duration?: number;
  /**
   * Callback when splash screen completes
   */
  onComplete?: () => void;
}

export default function Splash({ duration = 2800, onComplete }: SplashProps) {
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Smooth progress animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // Accelerate slightly at the end for snappier feel
        const increment = prev > 70 ? 8 : prev > 40 ? 4 : 2;
        return Math.min(prev + increment, 100);
      });
    }, duration / 50);

    // Hide splash screen after duration
    const timer = setTimeout(() => {
      setShow(false);
      onComplete?.();
    }, duration);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, [duration, onComplete]);

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 transition-opacity duration-700"
      style={{ opacity: progress >= 100 ? 0 : 1 }}
    >
      {/* Main content container */}
      <div className="text-center space-y-8 max-w-4xl px-8">
        {/* Logomark - Stylized shield with lifecycle loop */}
        <div className="flex justify-center mb-6">
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="animate-[fadeIn_0.8s_ease-in-out]"
          >
            {/* Shield base */}
            <path
              d="M60 10 L100 30 L100 60 Q100 90 60 110 Q20 90 20 60 L20 30 Z"
              fill="url(#shieldGradient)"
              stroke="#1f6f4a"
              strokeWidth="2"
              opacity="0.15"
            />
            
            {/* Lifecycle circular flow */}
            <circle
              cx="60"
              cy="60"
              r="28"
              stroke="url(#circleGradient)"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray="176"
              strokeDashoffset="0"
              className="animate-[spin_3s_linear_infinite]"
              style={{ transformOrigin: 'center' }}
            />
            
            {/* Inner checkmark */}
            <path
              d="M50 60 L57 67 L72 52"
              stroke="#2d8b5f"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="animate-[fadeIn_1.2s_ease-in-out_0.3s_both]"
            />
            
            {/* Gradient definitions */}
            <defs>
              <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2d8b5f" />
                <stop offset="100%" stopColor="#1f6f4a" />
              </linearGradient>
              <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2d8b5f" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#34a86f" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#2d8b5f" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Main title */}
        <div className="space-y-3">
          <h1 
            className="text-7xl md:text-8xl font-bold tracking-tight animate-[fadeIn_0.8s_ease-in-out]"
            style={{ color: '#2d8b5f' }}
          >
            RRLMS
          </h1>
          
          {/* Expanded title */}
          <p 
            className="text-xl md:text-2xl font-medium text-slate-700 animate-[fadeIn_1s_ease-in-out_0.2s_both]"
            style={{ letterSpacing: '0.02em' }}
          >
            Regulatory Reporting Lifecycle Management System
          </p>
        </div>

        {/* Tagline / value proposition */}
        <div className="pt-4 animate-[fadeIn_1.2s_ease-in-out_0.4s_both]">
          <p className="text-lg text-slate-600 font-medium">
            Governance <span className="mx-3 text-slate-400">•</span> 
            Precision <span className="mx-3 text-slate-400">•</span> 
            Compliance
          </p>
        </div>

        {/* Progress indicator */}
        <div className="pt-12 animate-[fadeIn_1s_ease-in-out_0.5s_both]">
          <div className="max-w-xs mx-auto space-y-3">
            {/* Progress bar */}
            <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 rounded-full transition-all duration-300 ease-out"
                style={{ 
                  width: `${progress}%`,
                  backgroundSize: '200% 100%',
                }}
              />
            </div>
            
            {/* Status text */}
            <p className="text-sm text-slate-500 font-medium">
              {progress < 30 && 'Initializing compliance engine...'}
              {progress >= 30 && progress < 60 && 'Loading regulatory frameworks...'}
              {progress >= 60 && progress < 90 && 'Preparing workflow engine...'}
              {progress >= 90 && 'Ready'}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle corner branding */}
      <div className="absolute bottom-8 text-center w-full animate-[fadeIn_1.5s_ease-in-out_0.6s_both]">
        <p className="text-xs text-slate-400 font-medium tracking-wide">
          MEDICAID & EXCHANGE REPORTING EXCELLENCE
        </p>
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
