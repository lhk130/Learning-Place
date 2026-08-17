import React from 'react';
import { motion } from 'framer-motion';

export type MascotExpression = 'idle' | 'cheer' | 'thinking' | 'sad' | 'proud' | 'wobble';

interface MascotProps {
  expression?: MascotExpression;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
  message?: string;
}

export const PyitTainHtaung: React.FC<MascotProps> = ({
  expression = 'idle',
  size = 'md',
  className = '',
  onClick,
  message
}) => {
  const sizeMap = {
    sm: 'w-16 h-20',
    md: 'w-28 h-36',
    lg: 'w-40 h-52',
    xl: 'w-56 h-72'
  };

  // Custom animation variants based on expression
  const getAnimation = () => {
    switch (expression) {
      case 'cheer':
        return {
          y: [0, -16, 0, -10, 0],
          rotate: [0, -6, 6, -3, 0],
          scale: [1, 1.06, 0.96, 1.04, 1],
          transition: { repeat: Infinity, duration: 1.4, ease: "easeInOut" }
        };
      case 'sad':
        return {
          y: [0, 8, 4, 0],
          rotate: [0, -15, 12, -8, 4, 0],
          transition: { repeat: Infinity, duration: 2.2, ease: "easeInOut" }
        };
      case 'thinking':
        return {
          rotate: [-4, 6, -4],
          y: [0, -3, 0],
          transition: { repeat: Infinity, duration: 2.5, ease: "easeInOut" }
        };
      case 'proud':
        return {
          scale: [1, 1.05, 1],
          rotate: [-2, 2, -2],
          transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
        };
      case 'wobble':
        return {
          rotate: [-25, 25, -18, 18, -10, 10, 0],
          transition: { duration: 1.2, ease: "easeOut" }
        };
      case 'idle':
      default:
        return {
          y: [0, -4, 0],
          rotate: [-3, 3, -3],
          transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
        };
    }
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Speech Bubble if message provided */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-2 px-3 py-1.5 bg-white rounded-2xl border-2 border-slate-200 shadow-md text-xs md:text-sm font-semibold text-slate-700 max-w-[200px] text-center relative z-10"
        >
          {message}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-slate-200 transform rotate-45" />
        </motion.div>
      )}

      {/* Tumbler Puppet */}
      <motion.div
        animate={getAnimation()}
        onClick={onClick}
        className={`${sizeMap[size]} cursor-pointer select-none origin-bottom`}
        whileTap={{ scale: 0.92, rotate: 18 }}
      >
        <svg viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
          {/* Shadow underneath */}
          <ellipse cx="100" cy="240" rx="60" ry="10" fill="#000000" fillOpacity="0.12" />

          {/* Traditional Burmese Top Knot (သျှောင်ပေစူး) */}
          <g id="top-knot">
            <ellipse cx="100" cy="30" rx="16" ry="14" fill="#1e293b" />
            <path d="M100 16 C95 10, 105 10, 100 6" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <circle cx="100" cy="36" r="5" fill="#e11d48" />
          </g>

          {/* Tumbler Body (Pear-shaped Burmese Tumbler) */}
          <path
            d="M50 110 C50 65, 80 40, 100 40 C120 40, 150 65, 150 110 C150 165, 175 230, 100 230 C25 230, 50 165, 50 110 Z"
            fill="url(#bodyGradient)"
            stroke="#b45309"
            strokeWidth="4"
          />

          {/* Face Area */}
          <ellipse cx="100" cy="105" rx="38" ry="34" fill="#fed7aa" />

          {/* Traditional Thanakha cheek patches (သနပ်ခါး) */}
          <ellipse cx="78" cy="115" rx="10" ry="7" fill="#fef08a" fillOpacity="0.85" />
          <ellipse cx="122" cy="115" rx="10" ry="7" fill="#fef08a" fillOpacity="0.85" />

          {/* Eyes according to expression */}
          {expression === 'sad' ? (
            <g id="eyes-sad">
              <path d="M72 104 Q80 98 88 104" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M112 104 Q120 98 128 104" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              {/* Tears */}
              <ellipse cx="76" cy="120" rx="3" ry="5" fill="#38bdf8" />
              <ellipse cx="124" cy="120" rx="3" ry="5" fill="#38bdf8" />
            </g>
          ) : expression === 'cheer' || expression === 'proud' ? (
            <g id="eyes-happy">
              {/* Curved smiling eyes */}
              <path d="M72 102 Q80 94 88 102" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M112 102 Q120 94 128 102" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Star sparkles */}
              <circle cx="95" cy="85" r="2" fill="#f59e0b" />
              <circle cx="105" cy="85" r="2" fill="#f59e0b" />
            </g>
          ) : expression === 'thinking' ? (
            <g id="eyes-thinking">
              <ellipse cx="80" cy="100" rx="5" ry="6" fill="#1e293b" />
              <ellipse cx="120" cy="98" rx="5" ry="6" fill="#1e293b" />
              <circle cx="82" cy="98" r="2" fill="#ffffff" />
              <circle cx="122" cy="96" r="2" fill="#ffffff" />
              {/* Eyebrows */}
              <path d="M74 92 Q80 90 86 94" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M114 94 Q120 90 126 92" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </g>
          ) : (
            <g id="eyes-idle">
              {/* Big friendly cartoon eyes */}
              <ellipse cx="80" cy="100" rx="6" ry="7" fill="#1e293b" />
              <ellipse cx="120" cy="100" rx="6" ry="7" fill="#1e293b" />
              <circle cx="82" cy="98" r="2.5" fill="#ffffff" />
              <circle cx="122" cy="98" r="2.5" fill="#ffffff" />
            </g>
          )}

          {/* Mouth */}
          {expression === 'sad' ? (
            <path d="M92 126 Q100 120 108 126" stroke="#e11d48" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : expression === 'cheer' || expression === 'proud' ? (
            <g id="mouth-open">
              <path d="M88 120 Q100 134 112 120 Z" fill="#e11d48" stroke="#9f1239" strokeWidth="2" />
              <path d="M94 126 Q100 132 106 126" fill="#f43f5e" />
            </g>
          ) : expression === 'thinking' ? (
            <ellipse cx="102" cy="123" rx="4" ry="4" fill="#e11d48" />
          ) : (
            <path d="M90 121 Q100 128 110 121" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" fill="none" />
          )}

          {/* Traditional Burmese Sarong Pattern (ပုဆိုး ချိတ်လိုင်းများ) */}
          <g id="longyi-pattern">
            <path d="M54 165 Q100 178 146 165" stroke="#f59e0b" strokeWidth="3" fill="none" />
            <path d="M46 190 Q100 205 154 190" stroke="#f59e0b" strokeWidth="3" fill="none" />
            <circle cx="100" cy="172" r="4" fill="#fbbf24" />
            <circle cx="75" cy="180" r="3" fill="#fbbf24" />
            <circle cx="125" cy="180" r="3" fill="#fbbf24" />
          </g>

          {/* Traditional Golden Burmese Neck Collar */}
          <path d="M78 140 Q100 152 122 140" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" fill="none" />

          {/* Gradients */}
          <defs>
            <linearGradient id="bodyGradient" x1="100" y1="40" x2="100" y2="230" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f59e0b" />
              <stop offset="0.6" stopColor="#d97706" />
              <stop offset="1" stopColor="#b45309" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
    </div>
  );
};
