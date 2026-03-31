import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Card = ({ children, className, hover = true, ...props }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -4, backgroundColor: 'rgba(255, 255, 255, 0.08)', boxShadow: '0 8px 40px rgba(0,0,0,0.5)' } : {}}
      className={twMerge(
        "border border-white/10 bg-white/5 backdrop-blur-xl rounded-2xl shadow-card p-6 transition-all duration-300",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
