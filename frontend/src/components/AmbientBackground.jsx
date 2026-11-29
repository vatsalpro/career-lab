import React from 'react';
import { motion } from 'framer-motion';

export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#f8fafc]"
    >
      {/* Top luminous wash */}
      <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-blue-50/80 via-indigo-50/30 to-transparent" />

      {/* Subtle architectural dot matrix */}
      <div
        className="absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 35%, #000 55%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 35%, #000 55%, transparent 100%)'
        }}
      />

      {/* Animated Aurora Orb 1 — Sky / Royal Blue (Top Left) */}
      <motion.div
        animate={{
          x: [0, 70, -30, 0],
          y: [0, 45, -25, 0],
          scale: [1, 1.12, 0.96, 1]
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute -top-36 -left-28 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-blue-300/30 via-sky-200/25 to-transparent blur-3xl"
      />

      {/* Animated Aurora Orb 2 — Soft Violet / Indigo (Top Right) */}
      <motion.div
        animate={{
          x: [0, -65, 35, 0],
          y: [0, 55, -30, 0],
          scale: [1, 0.94, 1.1, 1]
        }}
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute -top-24 -right-24 w-[560px] h-[560px] rounded-full bg-gradient-to-bl from-indigo-300/28 via-violet-200/25 to-transparent blur-3xl"
      />

      {/* Animated Aurora Orb 3 — Mint / Teal Accent (Bottom Center-Left) */}
      <motion.div
        animate={{
          x: [0, 55, -40, 0],
          y: [0, -50, 25, 0],
          scale: [1, 1.08, 0.95, 1]
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute -bottom-44 left-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-emerald-200/25 via-cyan-200/20 to-transparent blur-3xl"
      />

      {/* Gentle Floating Geometric Accents */}
      <motion.div
        animate={{ y: [0, -18, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden lg:block absolute top-36 left-[8%] w-5 h-5 rounded-md border border-blue-300/50 bg-white/50 backdrop-blur-xs shadow-2xs"
      />
      <motion.div
        animate={{ y: [0, 16, 0], rotate: [0, -15, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="hidden lg:block absolute top-64 right-[7%] w-4 h-4 rounded-full border border-indigo-300/50 bg-indigo-100/40"
      />
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [45, 65, 45] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="hidden lg:block absolute bottom-32 right-[14%] w-4 h-4 rounded-xs border border-emerald-300/50 bg-emerald-50/50"
      />
    </div>
  );
}
