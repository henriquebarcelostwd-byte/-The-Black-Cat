import React from 'react';
import { GlitchProps } from '../types';

export const GlitchText: React.FC<GlitchProps> = ({ children, intensity = 'medium', className = '', hover = false }) => {
  const baseClass = "relative inline-block";
  const hoverClass = hover ? "group-hover:animate-glitch-intense" : "";
  const animClass = intensity === 'high' ? "animate-glitch-constant" : "animate-glitch-subtle";

  return (
    <div className={`${baseClass} ${className} group`}>
      <span className={`relative z-10 ${hoverClass}`}>{children}</span>
      
      {/* Red Channel Shift */}
      <span 
        className={`absolute top-0 left-0 -z-10 translate-x-[2px] text-red-700 opacity-70 mix-blend-screen animate-pulse ${hover ? 'group-hover:translate-x-[4px]' : ''}`}
        aria-hidden="true"
      >
        {children}
      </span>

      {/* Blue Channel Shift */}
      <span 
        className={`absolute top-0 left-0 -z-10 -translate-x-[2px] text-blue-700 opacity-70 mix-blend-screen animate-pulse delay-75 ${hover ? 'group-hover:-translate-x-[4px]' : ''}`}
        aria-hidden="true"
      >
        {children}
      </span>
      
      {/* Green/Cyan Ghosting occasionally */}
      <span 
        className={`absolute top-0 left-0 -z-10 translate-x-0 text-cyan-500 opacity-30 mix-blend-screen animate-ghost hidden ${hover ? 'group-hover:block' : ''}`} 
        aria-hidden="true"
      >
        {children}
      </span>
    </div>
  );
};