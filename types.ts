// Fix: Import React to resolve namespace error for React.ReactNode
import React from 'react';

export enum MenuOption {
  START = 'START',
  STORY = 'STORY',
  OPTIONS = 'OPTIONS',
  CREDITS = 'CREDITS'
}

export interface GlitchProps {
  children: React.ReactNode;
  intensity?: 'low' | 'medium' | 'high';
  className?: string;
  hover?: boolean;
}