import React from 'react';
import { motion } from 'framer-motion';

/**
 * Colorful-yet-light living background with pastel mesh gradients,
 * animated flowing SVG ribbons, and playful floating glass shapes.
 */
export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Multi-hue Soft Daylight Base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, #e0e7ff 0%, #fae8ff 28%, #ffe4e6 52%, #cffafe 78%, #d1fae5 100%)',
          opacity: 0.58
        }}
      />

      {/* Vivid Pastel Mesh Blob 1 — Sky & Indigo (Top Left) */}
      <div className="animate-blob-slow absolute -top-28 -left-24 w-[540px] h-[540px] rounded-full bg-gradient-to-br from-sky-300/65 via-indigo-300/55 to-blue-200/30 blur-3xl" />

      {/* Vivid Pastel Mesh Blob 2 — Pink, Rose & Peach (Top Right) */}
      <div className="animate-blob-reverse absolute -top-20 right-[-8%] w-[560px] h-[560px] rounded-full bg-gradient-to-bl from-fuchsia-300/55 via-rose-300/50 to-amber-200/40 blur-3xl" />

      {/* Vivid Pastel Mesh Blob 3 — Mint, Emerald & Cyan (Bottom Left) */}
      <div className="animate-pulse-drift absolute -bottom-32 left-[8%] w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-emerald-300/55 via-teal-200/50 to-cyan-300/40 blur-3xl" />

      {/* Vivid Pastel Mesh Blob 4 — Warm Lavender & Coral (Bottom Right) */}
      <div className="animate-blob-slow absolute -bottom-28 right-[10%] w-[480px] h-[480px] rounded-full bg-gradient-to-tl from-violet-300/55 via-pink-200/45 to-amber-200/40 blur-3xl" />

      {/* Subtle Crisp Dot Grid Overlay for Modern SaaS Precision */}
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(ellipse 88% 80% at 50% 42%, #000 45%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 88% 80% at 50% 42%, #000 45%, transparent 100%)'
        }}
      />

      {/* Animated Flowing Gradient SVG Ribbons */}
      <svg
        className="absolute inset-x-0 top-12 w-full h-[520px] opacity-45"
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ribbonGrad1" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.0" />
            <stop offset="25%" stopColor="#6366f1" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#ec4899" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="ribbonGrad2" x1="1440" y1="0" x2="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.0" />
            <stop offset="35%" stopColor="#8b5cf6" stopOpacity="0.35" />
            <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <motion.path
          d="M-100 260 C 260 110, 620 410, 980 210 C 1220 90, 1380 260, 1540 190"
          stroke="url(#ribbonGrad1)"
          strokeWidth="2.5"
          strokeDasharray="10 10"
          animate={{ y: [0, -18, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M-100 340 C 320 440, 700 130, 1080 310 C 1280 390, 1400 220, 1540 290"
          stroke="url(#ribbonGrad2)"
          strokeWidth="2"
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      {/* Playful Floating Colorful 3D-Tinted Glass Shapes */}
      <motion.div
        animate={{ y: [0, -22, 0], rotate: [0, 14, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex absolute top-28 left-[5%] w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-400/35 to-indigo-500/30 border border-white/80 backdrop-blur-md shadow-lg shadow-indigo-500/10 items-center justify-center"
      >
        <div className="w-3.5 h-3.5 rounded-full bg-white/80" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 20, 0], rotate: [0, -18, 0] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="hidden md:flex absolute top-44 right-[5%] w-10 h-10 rounded-full bg-gradient-to-br from-pink-400/35 to-amber-300/35 border border-white/80 backdrop-blur-md shadow-lg shadow-rose-500/10 items-center justify-center"
      >
        <div className="w-3 h-3 rounded-xs rotate-45 bg-white/80" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -18, 0], x: [0, 10, 0], rotate: [12, 28, 12] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="hidden lg:block absolute bottom-28 left-[7%] w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-400/35 to-teal-300/35 border border-white/80 backdrop-blur-md shadow-md"
      />

      <motion.div
        animate={{ y: [0, 16, 0], x: [0, -12, 0], rotate: [-10, 10, -10] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.8 }}
        className="hidden lg:block absolute bottom-36 right-[9%] w-12 h-6 rounded-full bg-gradient-to-r from-violet-400/35 to-fuchsia-400/35 border border-white/80 backdrop-blur-md shadow-md"
      />
    </div>
  );
}
