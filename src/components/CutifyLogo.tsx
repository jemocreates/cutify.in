import React from 'react';
import { Scissors } from 'lucide-react';

interface CutifyLogoProps {
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Official Cutify brand logo matching the exact sidebar icon:
 * rounded-square accent badge with the -45deg rotated Lucide Scissors mark at 50% scale.
 */
export const CutifyLogo: React.FC<CutifyLogoProps> = ({ size = 'md', className = '' }) => {
  const containerClasses =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : 'h-8 w-8 rounded-xl shadow-xs';
  const iconClasses = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <span
      className={`flex items-center justify-center bg-theme-accent text-theme-on-accent ${containerClasses} ${className}`.trim()}
    >
      <Scissors className={`${iconClasses} -rotate-45`} />
    </span>
  );
};
