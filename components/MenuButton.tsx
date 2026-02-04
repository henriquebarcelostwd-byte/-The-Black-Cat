import React from 'react';
import { GlitchText } from './GlitchText';

interface MenuButtonProps {
  text: string;
  onClick: () => void;
  selected?: boolean;
  onMouseEnter?: () => void;
}

export const MenuButton: React.FC<MenuButtonProps> = ({ text, onClick, selected, onMouseEnter }) => {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className="text-left bg-transparent border-none cursor-pointer outline-none group my-4 relative pl-8 transition-all duration-75 block w-full"
    >
      {/* Selection Indicator (The little triangle or cursor) */}
      {selected && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-red-600 animate-pulse text-2xl font-bold">
          {'>'}
        </span>
      )}

      <div className={`text-4xl md:text-6xl uppercase tracking-widest font-vt323 transition-colors duration-100 ${selected ? 'text-red-500 scale-105' : 'text-stone-400 blur-[0.5px]'}`}>
        <GlitchText intensity={selected ? 'high' : 'low'} hover={selected}>
          {text}
        </GlitchText>
      </div>
    </button>
  );
};