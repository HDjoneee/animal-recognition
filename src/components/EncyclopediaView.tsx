import React from 'react';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { X, BookOpen } from 'lucide-react';

interface EncyclopediaViewProps {
  content: string;
  onClose: () => void;
  animalName: string;
}

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({ content, onClose, animalName }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-nature-950/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-nature-50 w-full max-w-4xl max-h-[90vh] rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 md:p-8 border-bottom border-nature-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-nature-100 rounded-2xl">
              <BookOpen className="w-6 h-6 text-nature-700" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-nature-900">{animalName}</h2>
              <p className="text-nature-500 text-sm font-medium uppercase tracking-widest">Complete Encyclopedia Entry</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-nature-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-nature-400" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 md:p-12">
          <div className="markdown-body">
            <Markdown>{content}</Markdown>
          </div>
        </div>
        
        <div className="p-6 border-t border-nature-200 bg-nature-50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-8 py-3 bg-nature-800 text-white rounded-xl font-medium hover:bg-nature-900 transition-colors"
          >
            Close Entry
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
