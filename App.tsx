import React, { useState, useEffect, useRef } from 'react';
import { VHSEffects } from './components/VHSEffects';
import { MenuButton } from './components/MenuButton';
import { GlitchText } from './components/GlitchText';
import { MenuOption } from './types';

// Global Styles for Custom Keyframes that Tailwind doesn't support easily inline
const GlobalStyles = () => (
  <style>{`
    @keyframes scanline {
      0% { background-position: 0% 0%; }
      100% { background-position: 0% 100%; }
    }
    @keyframes noise {
      0%, 100% { transform: translate(0,0); }
      10% { transform: translate(-5%,-10%); }
      20% { transform: translate(-15%,5%); }
      30% { transform: translate(7%,-25%); }
      40% { transform: translate(-5%,25%); }
      50% { transform: translate(-15%,10%); }
      60% { transform: translate(15%,0%); }
      70% { transform: translate(0%,15%); }
      80% { transform: translate(3%,35%); }
      90% { transform: translate(-10%,10%); }
    }
    @keyframes tracking {
      0% { top: -10%; opacity: 0; }
      50% { opacity: 0.5; }
      100% { top: 110%; opacity: 0; }
    }
    @keyframes glitch-constant {
      0% { transform: translate(0); }
      20% { transform: translate(-2px, 2px); }
      40% { transform: translate(-2px, -2px); }
      60% { transform: translate(2px, 2px); }
      80% { transform: translate(2px, -2px); }
      100% { transform: translate(0); }
    }
    @keyframes ghost {
      0% { opacity: 0; transform: translateX(0); }
      50% { opacity: 0.5; transform: translateX(10px); }
      100% { opacity: 0; transform: translateX(0); }
    }
    
    .animate-scanline {
      animation: scanline 8s linear infinite;
    }
    .animate-noise {
      animation: noise 0.5s steps(3) infinite;
    }
    .animate-tracking {
      animation: tracking 5s linear infinite;
      animation-delay: 2s;
    }
    .animate-glitch-constant {
      animation: glitch-constant 0.3s cubic-bezier(.25, .46, .45, .94) infinite both;
    }
    .font-vt323 {
      font-family: 'VT323', monospace;
    }
    
    /* Extreme Contrast Filter for the whole app to simulate bad tape transfer */
    .vhs-filter-layer {
      filter: contrast(1.2) brightness(1.1) sepia(0.3) saturate(1.2);
    }
  `}</style>
);

// Translation System
type Language = 'en' | 'es' | 'pt';

const TRANSLATIONS = {
  en: {
    START: 'PLAY TAPE',
    STORY: 'STORY',
    OPTIONS: 'SETTINGS',
    CREDITS: 'CREDITS',
    BACK: 'BACK',
    EJECT: 'EJECT',
    LOADING: 'LOADING...',
    DAMAGED: 'TAPE DAMAGED\nCANNOT PLAY',
    CORRUPTED: 'MENU IS CORRUPTED',
    CREDITS_TITLE: 'GAME MADE BY RIFT',
    CREDITS_SUB: 'THANK YOU TREVOR HENDERSON\nFOR MARKING MY CHILDHOOD',
    LANG_LABEL: 'LANGUAGE',
    MUSIC_LABEL: 'MUSIC',
    VOLUME_LABEL: 'VOLUME',
    ON: 'ON',
    OFF: 'OFF',
    NAV_HINT: '[ USE ARROW KEYS TO NAVIGATE ]',
    BACK_HINT: '[ PRESS ESC TO GO BACK ]',
    LANG_NAME: 'ENGLISH',
    NO_SIGNAL: 'NO SIGNAL',
    CHAPTER_1: 'CHAPTER 1',
    THE_FACTORY: 'THE FACTORY',
    CHAPTER_2: 'CHAPTER 2',
    LOCKED: 'LOCKED',
    ENTER: 'ENTER',
    PROLOGUE: 'PROLOGUE'
  },
  es: {
    START: 'REPRODUCIR',
    STORY: 'HISTORIA',
    OPTIONS: 'AJUSTES',
    CREDITS: 'CRÉDITOS',
    BACK: 'VOLVER',
    EJECT: 'EXPULSAR',
    LOADING: 'CARGANDO...',
    DAMAGED: 'CINTA DAÑADA\nERROR',
    CORRUPTED: 'ARCHIVOS CORRUPTOS',
    CREDITS_TITLE: 'JUEGO CREADO POR RIFT',
    CREDITS_SUB: 'GRACIAS TREVOR HENDERSON\nPOR MARCAR MI INFANCIA',
    LANG_LABEL: 'IDIOMA',
    MUSIC_LABEL: 'MÚSICA',
    VOLUME_LABEL: 'VOLUMEN',
    ON: 'SÍ',
    OFF: 'NO',
    NAV_HINT: '[ USA LAS FLECHAS PARA NAVEGAR ]',
    BACK_HINT: '[ PRESIONA ESC PARA VOLVER ]',
    LANG_NAME: 'ESPAÑOL',
    NO_SIGNAL: 'SIN SEÑAL',
    CHAPTER_1: 'CAPÍTULO 1',
    THE_FACTORY: 'LA FÁBRICA',
    CHAPTER_2: 'CAPÍTULO 2',
    LOCKED: 'BLOQUEADO',
    ENTER: 'ENTRAR',
    PROLOGUE: 'PRÓLOGO'
  },
  pt: {
    START: 'JOGAR FITA',
    STORY: 'HISTÓRIA',
    OPTIONS: 'CONFIGURAÇÕES',
    CREDITS: 'CRÉDITOS',
    BACK: 'VOLTAR',
    EJECT: 'EJETAR',
    LOADING: 'CARREGANDO...',
    DAMAGED: 'FITA DANIFICADA\nERRO',
    CORRUPTED: 'MENU CORROMPIDO',
    CREDITS_TITLE: 'JOGO FEITO POR RIFT',
    CREDITS_SUB: 'OBRIGADO TREVOR HENDERSON\nPOR MARCAR MINHA INFÂNCIA',
    LANG_LABEL: 'IDIOMA',
    MUSIC_LABEL: 'MÚSICA',
    VOLUME_LABEL: 'VOLUME',
    ON: 'SIM',
    OFF: 'NÃO',
    NAV_HINT: '[ USE AS SETAS PARA NAVEGAR ]',
    BACK_HINT: '[ PRESSIONE ESC PARA VOLTAR ]',
    LANG_NAME: 'PORTUGUÊS',
    NO_SIGNAL: 'SEM SINAL',
    CHAPTER_1: 'CAPÍTULO 1',
    THE_FACTORY: 'A FÁBRICA',
    CHAPTER_2: 'CAPÍTULO 2',
    LOCKED: 'TRANCADO',
    ENTER: 'ENTRAR',
    PROLOGUE: 'PRÓLOGO'
  }
};

const MENU_ITEMS = Object.values(MenuOption);
const LANGUAGES: Language[] = ['en', 'es', 'pt'];

const App: React.FC = () => {
  const [activeMenu, setActiveMenu] = useState<MenuOption | null>(null);
  const [displayText, setDisplayText] = useState<string | null>(null); // For generic text screens
  const [introText, setIntroText] = useState<string | null>(null); // For story intro cards
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lang, setLang] = useState<Language>('en');
  
  // Settings State
  const [isMusicEnabled, setIsMusicEnabled] = useState(true);
  const [volume, setVolume] = useState(50);
  const [settingsIndex, setSettingsIndex] = useState(0); // 0: Lang, 1: Music, 2: Volume

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const t = TRANSLATIONS[lang];

  // Random flicker effect for the background
  const [bgOpacity, setBgOpacity] = useState(0.4);
  
  useEffect(() => {
    const flickerInterval = setInterval(() => {
      // Randomly dim the background to simulate bad bulb or tape drop
      setBgOpacity(Math.random() > 0.9 ? 0.2 : 0.4);
    }, 100);
    return () => clearInterval(flickerInterval);
  }, []);

  // Audio Initialization
  useEffect(() => {
    const audio = new Audio("https://files.catbox.moe/ss1crm.mp3");
    audio.loop = true;
    audioRef.current = audio;

    // Attempt autoplay
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Auto-play was prevented. Setup a one-time click listener to start it.
        const enableAudio = () => {
          if (isMusicEnabled && audioRef.current) {
             audioRef.current.play().catch(e => console.error(e));
          }
          document.removeEventListener('click', enableAudio);
          document.removeEventListener('keydown', enableAudio);
        };
        document.addEventListener('click', enableAudio);
        document.addEventListener('keydown', enableAudio);
      });
    }

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  // Audio Control Effect
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
      if (!isMusicEnabled) {
        audioRef.current.pause();
      } else {
        // Only try to play if it's paused and we want it enabled.
        // We catch errors because browser policy might still block it if no interaction has happened yet.
        if (audioRef.current.paused) {
             audioRef.current.play().catch(() => {}); 
        }
      }
    }
  }, [volume, isMusicEnabled]);

  const toggleLanguage = () => {
    setLang(prev => {
      const currentIndex = LANGUAGES.indexOf(prev);
      const nextIndex = (currentIndex + 1) % LANGUAGES.length;
      return LANGUAGES[nextIndex];
    });
  };

  // Keyboard Navigation Logic
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If Intro Card is open
      if (introText) {
          if (e.key === 'Escape' || e.key === 'Backspace') {
              setIntroText(null);
          } else if (e.key === 'Enter') {
              startLevel();
          }
          return;
      }

      // Back Navigation from Submenus
      if (activeMenu) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          handleBack();
          return;
        }
        
        // Special logic for Settings menu
        if (activeMenu === MenuOption.OPTIONS) {
          if (e.key === 'ArrowUp') {
            setSettingsIndex(prev => (prev - 1 + 3) % 3);
          } else if (e.key === 'ArrowDown') {
            setSettingsIndex(prev => (prev + 1) % 3);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            if (settingsIndex === 0) {
              toggleLanguage();
            } else if (settingsIndex === 1) {
              setIsMusicEnabled(prev => !prev);
            } else if (settingsIndex === 2) {
              const delta = e.key === 'ArrowRight' ? 10 : -10;
              setVolume(prev => Math.max(0, Math.min(100, prev + delta)));
            }
          }
        }
        return;
      }

      // Main Menu Navigation
      switch (e.key) {
        case 'ArrowDown':
          setSelectedIndex((prev) => (prev + 1) % MENU_ITEMS.length);
          break;
        case 'ArrowUp':
          setSelectedIndex((prev) => (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
          break;
        case 'Enter':
          handleMenuSelect(MENU_ITEMS[selectedIndex]);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMenu, selectedIndex, lang, settingsIndex, introText]); 

  const handleMenuSelect = (option: MenuOption) => {
    setActiveMenu(option);
    
    if (option === MenuOption.START) {
        startLevel();
        return;
    }

    if (option === MenuOption.OPTIONS) {
        setSettingsIndex(0); // Reset selection when opening settings
    }

    // Story, Options and Credits use custom JSX rendering in the return statement
    setDisplayText(null); 
  };

  const handleBack = () => {
    setActiveMenu(null);
    setDisplayText(null);
    setIntroText(null);
  }

  const handleChapterClick = (chapter: number) => {
      if (chapter === 1) {
          setIntroText("YOU WERE WATCHING TV AT HOME\nUNTIL YOU HEAR A NOISE\nAT YOUR WINDOW");
      }
      // Chapter 2 is locked
  };

  const startLevel = () => {
    setIntroText(null);
    setDisplayText(t.LOADING);
    setTimeout(() => {
        setDisplayText(t.DAMAGED);
    }, 2000);
  };

  // Use a dark, gritty placeholder. 
  // ID 238 is a city, 239 is dark leaves/texture. 
  // We use grayscale and brightness filters to make it almost black.
  const bgImage = "https://picsum.photos/id/1028/1920/1080"; 

  // Helper to render the Back button
  const BackButton = () => (
    <div className="flex flex-col items-center mt-12 md:mt-16">
       <button 
          onClick={handleBack}
          className="text-3xl text-stone-400 hover:text-white font-vt323 border-b-2 border-transparent hover:border-red-600 transition-colors uppercase group"
      >
          <span className="group-hover:hidden">{'<'} {t.BACK}</span>
          <span className="hidden group-hover:inline">{'<'} {t.EJECT}</span>
      </button>
      <div className="mt-4 text-stone-600 font-vt323 text-lg opacity-50">
          {t.BACK_HINT}
      </div>
    </div>
  );

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden select-none vhs-filter-layer cursor-none">
      <GlobalStyles />
      
      {/* Background Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-75 ease-linear pointer-events-none"
        style={{ 
          backgroundImage: `url(${bgImage})`,
          opacity: bgOpacity,
          filter: 'grayscale(100%) contrast(200%) brightness(30%) blur(2px)' 
        }}
      />
      
      {/* Deep Shadow Overlay to ensure right side is dark */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-l from-black via-black/90 to-transparent pointer-events-none" />

      {/* Main Content Area */}
      <div className="relative z-10 w-full h-full flex flex-col justify-center p-8 md:p-24">
        
        {/* Date/Time Overlay - Top Left */}
        <div className="absolute top-12 left-12 text-2xl text-white/50 font-vt323 tracking-widest animate-pulse">
            PLAY {'>'}
            <br/>
            SP 0:00:00
        </div>
        
         {/* Date/Time Overlay - Top Right */}
         <div className="absolute top-12 right-12 text-2xl text-white/50 font-vt323 tracking-widest">
            OCT 31 1998
        </div>

        {/* --- MAIN MENU --- */}
        {!activeMenu && (
          <div className="max-w-xl">
            {/* Title Section */}
            <div className="mb-24 relative">
              <h1 className="text-7xl md:text-9xl font-bold text-stone-200 font-vt323 tracking-tighter leading-none mix-blend-difference transform -skew-x-6">
                <GlitchText intensity="medium">THE</GlitchText>
                <br />
                <span className="text-red-700 text-shadow-red">
                  <GlitchText intensity="high">BLACK CAT</GlitchText>
                </span>
              </h1>
            </div>

            {/* Menu Options */}
            <div className="flex flex-col space-y-2 items-start">
              {MENU_ITEMS.map((option, index) => (
                <MenuButton 
                  key={option} 
                  text={t[option]} 
                  onClick={() => handleMenuSelect(option)}
                  selected={index === selectedIndex}
                  onMouseEnter={() => setSelectedIndex(index)}
                />
              ))}
            </div>

            {/* Hint Text */}
            <div className="mt-12 text-stone-600 font-vt323 text-lg opacity-50">
                {t.NAV_HINT}
            </div>
          </div>
        )}

        {/* --- GENERIC TEXT SCREENS (START) --- */}
        {activeMenu && displayText && (
          <div className="w-full h-full flex items-center justify-center flex-col">
            <h2 className="text-6xl md:text-8xl text-red-600 font-vt323 animate-pulse text-center whitespace-pre-line">
              {displayText}
            </h2>
            {displayText !== t.NO_SIGNAL && <BackButton />}
          </div>
        )}
        
        {/* --- STORY MENU --- */}
        {activeMenu === MenuOption.STORY && (
          <div className="w-full h-full flex flex-col items-center justify-center relative">
             <h2 className="text-6xl text-red-600 font-vt323 mb-8 md:mb-12 border-b border-red-900/50 pb-4">
               {t.STORY}
             </h2>

             <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center justify-center w-full max-w-6xl px-4">
                {/* Chapter 1 - Image + Title Overlay */}
                <div 
                    onClick={() => handleChapterClick(1)}
                    className="group relative w-full md:w-1/2 aspect-video bg-stone-900 border-2 border-stone-700 hover:border-red-600 transition-all overflow-hidden cursor-pointer shadow-[0_0_20px_rgba(0,0,0,0.8)]"
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center opacity-70 group-hover:opacity-100 transition-all duration-300 scale-100 group-hover:scale-105"
                    style={{ backgroundImage: 'url(https://i.postimg.cc/Hxn5sgwp/Chat-GPT-Image-4-de-fev-de-2026-19-09-39.png)' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
                  
                   {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 p-6 md:p-8 text-left w-full">
                    <div className="text-red-500 text-2xl md:text-3xl font-vt323 mb-2 font-bold tracking-widest drop-shadow-md">{t.CHAPTER_1}</div>
                    <div className="text-stone-100 text-4xl md:text-6xl font-vt323 leading-none group-hover:text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
                      <GlitchText intensity="low" hover={true}>{t.THE_FACTORY}</GlitchText>
                    </div>
                  </div>
                  
                  {/* Play Indicator on Hover */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20 pointer-events-none">
                     <span className="text-white/80 text-6xl font-vt323 tracking-widest border-2 border-white/50 px-6 py-2 bg-black/50 backdrop-blur-sm">PLAY</span>
                  </div>
                </div>

                {/* Chapter 2 - Locked */}
                <div className="relative w-full md:w-1/2 aspect-video bg-black/80 border-2 border-stone-900 flex flex-col items-center justify-center select-none group">
                   {/* Grid Pattern Background */}
                   <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[length:32px_32px]" />
                   
                   <div className="relative z-10 flex flex-col items-center">
                     <div className="text-5xl md:text-7xl mb-4 opacity-50 group-hover:opacity-70 transition-opacity">🔒</div>
                     <div className="text-stone-600 text-3xl md:text-4xl font-vt323 mb-1">{t.CHAPTER_2}</div>
                     <div className="text-red-900/70 text-xl md:text-2xl font-vt323 tracking-[0.2em] font-bold border border-red-900/30 px-3 py-1 bg-red-950/20">{t.LOCKED}</div>
                   </div>
                   
                   {/* Locked Overlay Effect */}
                   <div className="absolute inset-0 bg-stone-950/50 mix-blend-multiply" />
                </div>
             </div>
             
             {/* INTRO MODAL OVERLAY */}
             {introText && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                    <div className="max-w-3xl w-full border-4 border-double border-red-900/60 bg-stone-950 p-8 md:p-12 flex flex-col items-center text-center relative shadow-[0_0_100px_rgba(50,0,0,0.3)]">
                        {/* Corner Accents */}
                        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-red-700/50" />
                        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-red-700/50" />
                        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-red-700/50" />
                        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-red-700/50" />
                        
                        <h3 className="text-4xl md:text-6xl text-red-600 font-vt323 mb-8 animate-pulse tracking-[0.2em] border-b border-red-900/30 pb-2 w-full">
                            {t.PROLOGUE}
                        </h3>
                        
                        <p className="text-3xl md:text-5xl text-stone-300 font-vt323 leading-relaxed whitespace-pre-line mb-16 tracking-wide drop-shadow-md">
                            {introText}
                        </p>
                        
                        <div className="flex gap-12 items-center">
                             <button 
                                onClick={() => setIntroText(null)} 
                                className="text-2xl text-stone-500 hover:text-white font-vt323 transition-colors uppercase"
                             >
                                 {t.BACK}
                             </button>
                             <button 
                                onClick={startLevel} 
                                className="text-3xl text-red-500 hover:text-black hover:bg-red-600 font-vt323 border-2 border-red-800 px-8 py-2 transition-all uppercase tracking-widest animate-bounce-subtle"
                             >
                                 {t.ENTER} {'>'}
                             </button>
                        </div>
                    </div>
                </div>
             )}

             <BackButton />
          </div>
        )}

        {/* --- CREDITS SCREEN --- */}
        {activeMenu === MenuOption.CREDITS && (
           <div className="w-full h-full flex items-center justify-center flex-col">
             <div className="text-center space-y-8 animate-glitch-subtle">
               <h2 className="text-5xl md:text-7xl text-stone-200 font-vt323 font-bold">
                 <GlitchText intensity="medium">{t.CREDITS_TITLE}</GlitchText>
               </h2>
               <div className="w-24 h-1 bg-red-800 mx-auto opacity-50" />
               <p className="text-2xl md:text-4xl text-stone-400 font-vt323 whitespace-pre-line leading-relaxed">
                 {t.CREDITS_SUB}
               </p>
             </div>
             <BackButton />
           </div>
        )}

        {/* --- SETTINGS SCREEN --- */}
        {activeMenu === MenuOption.OPTIONS && (
          <div className="w-full h-full flex items-center justify-center flex-col">
            <h2 className="text-6xl text-red-600 font-vt323 mb-12 border-b border-red-900/50 pb-4">
              {t.OPTIONS}
            </h2>
            
            <div className="flex flex-col space-y-8 text-4xl md:text-5xl font-vt323 w-full max-w-3xl">
              
              {/* Language Setting */}
              <div 
                className={`flex items-center justify-between transition-colors ${settingsIndex === 0 ? 'text-red-500' : 'text-stone-500'}`}
                onMouseEnter={() => setSettingsIndex(0)}
              >
                <span className="flex items-center gap-2">
                   {settingsIndex === 0 && <span className="animate-pulse">{'>'}</span>} 
                   {t.LANG_LABEL}:
                </span>
                <button 
                  onClick={toggleLanguage}
                  className={`${settingsIndex === 0 ? 'text-stone-200' : 'text-stone-600'} hover:text-red-500 transition-colors flex items-center gap-4 group`}
                >
                  <span className={`${settingsIndex === 0 ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100`}>{'<'}</span>
                  <span className="min-w-[200px] text-center">{t.LANG_NAME}</span>
                  <span className={`${settingsIndex === 0 ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100`}>{'>'}</span>
                </button>
              </div>

              {/* Music Setting */}
              <div 
                className={`flex items-center justify-between transition-colors ${settingsIndex === 1 ? 'text-red-500' : 'text-stone-500'}`}
                onMouseEnter={() => setSettingsIndex(1)}
              >
                 <span className="flex items-center gap-2">
                   {settingsIndex === 1 && <span className="animate-pulse">{'>'}</span>} 
                   {t.MUSIC_LABEL}:
                </span>
                <button 
                  onClick={() => setIsMusicEnabled(!isMusicEnabled)}
                  className={`${settingsIndex === 1 ? 'text-stone-200' : 'text-stone-600'} hover:text-red-500 transition-colors flex items-center gap-4 group`}
                >
                  <span className={`${settingsIndex === 1 ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100`}>{'<'}</span>
                  <span className="min-w-[200px] text-center">{isMusicEnabled ? t.ON : t.OFF}</span>
                  <span className={`${settingsIndex === 1 ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100`}>{'>'}</span>
                </button>
              </div>

               {/* Volume Setting */}
               <div 
                className={`flex items-center justify-between transition-colors ${settingsIndex === 2 ? 'text-red-500' : 'text-stone-500'}`}
                onMouseEnter={() => setSettingsIndex(2)}
              >
                 <span className="flex items-center gap-2">
                   {settingsIndex === 2 && <span className="animate-pulse">{'>'}</span>} 
                   {t.VOLUME_LABEL}:
                </span>
                <div 
                  className={`flex items-center gap-4 ${settingsIndex === 2 ? 'text-stone-200' : 'text-stone-600'}`}
                >
                   <span className={`${settingsIndex === 2 ? 'opacity-100' : 'opacity-0'}`}>{'<'}</span>
                   <div className="flex gap-1">
                      {/* Visual Bar for Volume */}
                      {[...Array(10)].map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-3 h-6 ${i < (volume / 10) ? (settingsIndex === 2 ? 'bg-red-600' : 'bg-stone-600') : 'bg-stone-900'}`}
                          />
                      ))}
                   </div>
                   <span className="w-12 text-right">{volume}%</span>
                   <span className={`${settingsIndex === 2 ? 'opacity-100' : 'opacity-0'}`}>{'>'}</span>
                </div>
              </div>

            </div>
            
            <BackButton />
          </div>
        )}

      </div>

      {/* VHS Overlay Effects (Top Layer) */}
      <VHSEffects />
      
      {/* Footer Copyright */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-stone-700 text-sm font-vt323 tracking-widest opacity-40">
        © 1998 UNKNOWN STUDIOS LTD.
      </div>
    </div>
  );
};

export default App;