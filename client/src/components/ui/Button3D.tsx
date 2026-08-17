import React from 'react';
import { soundFx } from '../../audio/audioEngine';

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'green' | 'blue' | 'red' | 'yellow' | 'white' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'full';
  children: React.ReactNode;
  playAudio?: boolean;
}

export const Button3D: React.FC<Button3DProps> = ({
  variant = 'green',
  size = 'md',
  children,
  className = '',
  disabled = false,
  playAudio = true,
  onClick,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (playAudio) {
      soundFx.playTap();
    }
    onClick?.(e);
  };

  const variantClasses = {
    green: 'btn-3d-green',
    blue: 'btn-3d-blue',
    red: 'btn-3d-red',
    yellow: 'btn-3d-yellow',
    white: 'btn-3d-white',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 border-none'
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs md:text-sm',
    md: 'px-5 py-3 text-sm md:text-base font-bold',
    lg: 'px-7 py-4 text-base md:text-lg font-extrabold',
    full: 'w-full py-3.5 text-base md:text-lg font-bold'
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`btn-3d ${disabled ? 'btn-3d-disabled' : variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
