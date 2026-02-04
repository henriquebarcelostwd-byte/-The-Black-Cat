import React from 'react';

export const VHSEffects: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden h-full w-full">
      {/* Scanlines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] pointer-events-none animate-scanline" />
      
      {/* Static Noise */}
      <div className="absolute inset-0 opacity-[0.15] pointer-events-none mix-blend-overlay animate-noise">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.6)_90%,rgba(0,0,0,0.9)_100%)] pointer-events-none" />
      
      {/* Screen Curvature (Subtle CRT edge effect) */}
      <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.9)] pointer-events-none" />
      
      {/* Random Screen Roll Line */}
      <div className="absolute w-full h-1 bg-white/10 animate-tracking top-[-10%]" />
    </div>
  );
};