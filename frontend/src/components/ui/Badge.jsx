import React from 'react';
import { twMerge } from 'tailwind-merge';

const Badge = ({ children, variant = 'neutral', className }) => {
  const variants = {
    neutral: 'bg-white/10 text-white/70 border-white/20',
    happy: 'bg-calm/10 text-calm border-calm/30',
    stress: 'bg-caution/10 text-caution border-caution/30',
    anxiety: 'bg-risk/10 text-risk border-risk/30',
    burnout_risk: 'bg-risk/20 text-risk border-risk/50 font-bold'
  };

  return (
    <span className={twMerge(
      "px-3 py-1 rounded-full border text-xs font-medium uppercase tracking-wider",
      variants[variant.replace('_', '-')] || variants.neutral,
      className
    )}>
      {children}
    </span>
  );
};

export default Badge;
