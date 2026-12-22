import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ size = 'md', to = '/', showText = true, className = '' }) {
  const sizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14'
  };

  const textClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const content = (
    <div className={`flex items-center gap-2.5 font-display font-bold tracking-tight ${className}`}>
      {/* Brand Icon SVG: Leaf + Heart-pulse ECG */}
      <div className={`relative ${sizeClasses[size]} flex-shrink-0 flex items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 via-primary-500 to-secondary-500 p-1.5 shadow-md shadow-primary-500/20 text-white`}>
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          {/* Leaf Contour */}
          <path
            d="M50 12 C30 12 18 32 18 58 C18 76 34 86 50 86 C66 86 82 76 82 58 C82 32 70 12 50 12 Z"
            fill="white"
            fillOpacity="0.22"
          />
          {/* ECG Heartbeat Line */}
          <path
            d="M16 55 L32 55 L39 40 L47 70 L55 30 L63 65 L69 55 L84 55"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Glowing Leaf Bud */}
          <circle cx="50" cy="18" r="4" fill="#6EE7B7" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className={`font-extrabold leading-none ${textClasses[size]} text-slate-900 dark:text-white flex items-center gap-1`}>
            <span>Wellora</span>
            <span className="text-primary-600 dark:text-primary-400 font-black">AI</span>
          </div>
          {size === 'lg' || size === 'xl' ? (
            <span className="text-[10px] uppercase font-semibold tracking-widest text-primary-600/80 dark:text-primary-400/80 mt-0.5">
              Personal Health Assistant
            </span>
          ) : null}
        </div>
      )}
    </div>
  );

  if (to) {
    return <Link to={to} className="inline-block hover:opacity-95 transition-opacity">{content}</Link>;
  }

  return content;
}
