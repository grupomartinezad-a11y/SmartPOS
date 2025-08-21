import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  glow = false,
  loading = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const baseClasses = clsx(
    'relative inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    glow && 'animate-glow',
    {
      // Variants
      'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500': variant === 'primary',
      'bg-gray-700 hover:bg-gray-600 text-white focus:ring-gray-500': variant === 'secondary',
      'bg-accent-600 hover:bg-accent-700 text-white focus:ring-accent-500': variant === 'accent',
      'bg-success-600 hover:bg-success-700 text-white focus:ring-success-500': variant === 'success',
      'bg-warning-600 hover:bg-warning-700 text-white focus:ring-warning-500': variant === 'warning',
      'bg-danger-600 hover:bg-danger-700 text-white focus:ring-danger-500': variant === 'danger',
      'bg-transparent hover:bg-gray-800 text-gray-300 hover:text-white focus:ring-gray-500': variant === 'ghost',
      
      // Sizes
      'px-3 py-1.5 text-sm': size === 'sm',
      'px-4 py-2 text-sm': size === 'md',
      'px-6 py-3 text-base': size === 'lg',
      'px-8 py-4 text-lg': size === 'xl',
    }
  );

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={clsx(baseClasses, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <span className={loading ? 'opacity-0' : ''}>{children}</span>
    </motion.button>
  );
};
