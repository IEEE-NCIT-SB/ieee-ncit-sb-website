import React from 'react';

interface IEEELogoProps {
  className?: string;
  hideText?: boolean;
}

export default function IEEELogo({ className = 'h-8', hideText = false }: IEEELogoProps) {
  return (
    <div className={`flex items-center space-x-2 select-none ${className}`}>
      {/* Official IEEE Blue Diamond Emblem */}
      <svg
        viewBox="0 0 100 100"
        className="h-full aspect-square"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Diamond with crisp corners */}
        <path
          d="M50 5 L95 50 L50 95 L5 50 Z"
          fill="#00629B"
          stroke="#002855"
          strokeWidth="1.5"
        />
        {/* Vertical center axis */}
        <line x1="50" y1="12" x2="50" y2="88" stroke="white" strokeWidth="4" strokeLinecap="round" />
        
        {/* Field Line 1 (Upper EMF Loop) */}
        <path
          d="M26 44 C 34 32, 66 32, 74 44"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* Field Line 2 (Lower EMF Loop) */}
        <path
          d="M26 56 C 34 68, 66 68, 74 56"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* Vector Field Arrows representing magnetic flux */}
        {/* Upper Arrow pointing clockwise */}
        <polygon points="50,22 56,28 50,34" fill="white" />
        {/* Lower Arrow pointing counter-clockwise */}
        <polygon points="50,78 44,72 50,66" fill="white" />
      </svg>
      
      {!hideText && (
        <span className="font-display font-extrabold tracking-tighter text-xl text-ieee-navy leading-none">
          IEEE
        </span>
      )}
    </div>
  );
}
