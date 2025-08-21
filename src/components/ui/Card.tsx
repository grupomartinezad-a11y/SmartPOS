import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  glow = false,
  hover = false,
}) => {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -2 } : undefined}
      className={clsx(
        'bg-gray-800 border border-gray-700 rounded-lg p-6',
        'shadow-lg backdrop-blur-sm',
        glow && 'ring-2 ring-primary-500/20 shadow-primary-500/10',
        hover && 'hover:shadow-xl hover:border-gray-600 transition-all duration-200',
        className
      )}
    >
      {children}
    </motion.div>
  );
};
