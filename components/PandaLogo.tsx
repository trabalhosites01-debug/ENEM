
import React from 'react';

interface PandaLogoProps {
  size?: number;
  className?: string;
}

export const PandaLogo: React.FC<PandaLogoProps> = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.1"/>
    <circle cx="7" cy="7" r="2.5" fill="currentColor"/>
    <circle cx="17" cy="7" r="2.5" fill="currentColor"/>
    <path d="M12 19C16.4183 19 20 15.4183 20 11C20 6.58172 16.4183 3 12 3C7.58172 3 4 6.58172 4 11C4 15.4183 7.58172 19 12 19Z" fill="white" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="8.5" cy="10.5" r="1.5" fill="currentColor"/>
    <circle cx="15.5" cy="10.5" r="1.5" fill="currentColor"/>
    <path d="M11 14.5C11 14.5 11.5 15.5 12 15.5C12.5 15.5 13 14.5 13 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M10 13C10 13 10.5 12.5 12 12.5C13.5 12.5 14 13 14 13" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
  </svg>
);
