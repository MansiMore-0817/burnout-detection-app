import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import Card from './Card';
import Button from './Button';

const Modal = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <Card 
            className="relative w-full max-w-lg p-0 overflow-hidden shadow-glow-md" 
            hover={false}
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="text-xl font-bold">{title}</h3>
              <button 
                onClick={onClose} 
                className="p-1 rounded-full hover:bg-white/10 text-white/50 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              {children}
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
              <Button onClick={onClose}>Close</Button>
            </div>
          </Card>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
