import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Lumi — CareerLab's playful, friendly animated companion mascot.
 * Replaces generic robot icons with an expressive, warm character.
 */
export default function CoachMascot({
  size = 36,
  mood = 'idle', // 'idle' | 'thinking' | 'happy'
  interactive = true,
  className = ''
}) {
  const [hovered, setHovered] = useState(false);
  const isHappy = hovered || mood === 'happy';
  const isThinking = mood === 'thinking';

  return (
    <motion.div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      animate={
        isHappy
          ? { y: [0, -4, 0], rotate: [0, -7, 7, -3, 0], scale: 1.07 }
          : isThinking
          ? { y: [0, -2, 0], rotate: [-3, 3, -3] }
          : { y: [0, -2.5, 0] }
      }
      transition={
        isHappy
          ? { duration: 0.65, ease: 'easeInOut' }
          : isThinking
          ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
      }
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {/* Soft ambient glow behind Lumi */}
      <motion.span
        animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-400 via-indigo-400 to-violet-400 blur-xs pointer-events-none"
      />

      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 overflow-visible drop-shadow-xs"
      >
        <defs>
          <linearGradient id="lumiBodyGrad" x1="10" y1="8" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="48%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="lumiFaceGrad" x1="16" y1="18" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#eef2ff" />
          </linearGradient>
        </defs>

        {/* Playful Floating Sparkle Star Crest on Top */}
        <motion.g
          animate={
            isThinking
              ? { rotate: 360 }
              : isHappy
              ? { y: [-2, -5, -2], scale: [1, 1.25, 1] }
              : { y: [0, -2, 0], rotate: [-6, 6, -6] }
          }
          transition={
            isThinking
              ? { duration: 2, repeat: Infinity, ease: 'linear' }
              : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ originX: '32px', originY: '8px' }}
        >
          <path
            d="M32 1L34.2 5.8L39 8L34.2 10.2L32 15L29.8 10.2L25 8L29.8 5.8L32 1Z"
            fill="#fbbf24"
          />
        </motion.g>

        {/* Cute Side Ear / Winglet Nubs */}
        <circle cx="9" cy="35" r="5" fill="#6366f1" />
        <circle cx="55" cy="35" r="5" fill="#6366f1" />

        {/* Main Rounded Friendly Body */}
        <rect
          x="10"
          y="14"
          width="44"
          height="42"
          rx="20"
          fill="url(#lumiBodyGrad)"
        />

        {/* Specular Gloss Highlight */}
        <ellipse
          cx="24"
          cy="20"
          rx="8"
          ry="3"
          transform="rotate(-14 24 20)"
          fill="white"
          fillOpacity="0.38"
        />

        {/* Warm Cream/White Inner Face Visor */}
        <rect
          x="15"
          y="22"
          width="34"
          height="26"
          rx="13"
          fill="url(#lumiFaceGrad)"
        />

        {/* Rosy Friendly Cheeks */}
        <ellipse cx="20.5" cy="38.5" rx="3.2" ry="1.8" fill="#fb7185" fillOpacity="0.55" />
        <ellipse cx="43.5" cy="38.5" rx="3.2" ry="1.8" fill="#fb7185" fillOpacity="0.55" />

        {/* Expressive Eyes */}
        {isHappy ? (
          /* Happy ^ ^ Cheerful Arcs */
          <g stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" fill="none">
            <path d="M21.5 34.5C22.8 31.8 25.7 31.8 27 34.5" />
            <path d="M37 34.5C38.3 31.8 41.2 31.8 42.5 34.5" />
          </g>
        ) : (
          /* Blinking & Curious Looking Eyes */
          <motion.g
            animate={
              isThinking
                ? { x: [-2.2, 2.2, -2.2], y: [-1, 0, -1] }
                : { scaleY: [1, 1, 1, 0.12, 1, 1] }
            }
            transition={
              isThinking
                ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 3.8, repeat: Infinity, times: [0, 0.44, 0.48, 0.51, 0.55, 1] }
            }
            style={{ originX: '32px', originY: '33px' }}
          >
            <circle cx="24.5" cy="33" r="3.2" fill="#1e1b4b" />
            <circle cx="25.6" cy="31.8" r="1.1" fill="white" />

            <circle cx="39.5" cy="33" r="3.2" fill="#1e1b4b" />
            <circle cx="40.6" cy="31.8" r="1.1" fill="white" />
          </motion.g>
        )}

        {/* Friendly Smile */}
        {isThinking ? (
          <circle cx="32" cy="41" r="2" fill="#4f46e5" />
        ) : (
          <path
            d={isHappy ? 'M27.5 39.5C29 43 35 43 36.5 39.5' : 'M28.5 40C30 42.2 34 42.2 35.5 40'}
            stroke="#1e1b4b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  );
}

/**
 * Floating bottom-right welcoming companion launcher.
 */
export function FloatingCoachLauncher({ isOpen, onOpen }) {
  const [hovered, setHovered] = useState(false);

  if (isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, x: 12, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="hidden sm:block bg-white/95 backdrop-blur-md text-slate-800 text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-lg border border-slate-200/90"
          >
            <span className="text-blue-600 font-bold">Hi, I’m Lumi!</span> Ask me interview or career questions ✨
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="group relative flex items-center gap-2.5 bg-white/95 backdrop-blur-md hover:bg-white pl-2.5 pr-4 py-2 rounded-full shadow-xl shadow-indigo-500/15 border border-indigo-200/80 transition-colors"
        aria-label="Open Lumi Career & Interview Guide"
      >
        <CoachMascot size={38} mood={hovered ? 'happy' : 'idle'} interactive={false} />
        <div className="text-left pr-0.5">
          <div className="text-xs font-extrabold text-slate-900 leading-tight flex items-center gap-1">
            <span>Ask Lumi</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="text-[10px] font-medium text-slate-500 leading-tight">
            Career & Interview Guide
          </div>
        </div>
      </motion.button>
    </div>
  );
}
