import React from 'react';
import { useTournament } from '../context/TournamentContext';

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  flipOnLtr?: boolean;
}

export function Icon({ name, className = '', filled = false, flipOnLtr = false }: IconProps) {
  const { lang } = useTournament();
  const flipClass = flipOnLtr && lang === 'en' ? 'rotate-180' : '';

  return (
    <span
      className={`material-symbols-outlined ${flipClass} ${className}`}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
