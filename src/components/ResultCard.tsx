import React from 'react';
import { motion } from 'motion/react';
import { Shield, Info, MapPin, Utensils, Sparkles, ChevronRight } from 'lucide-react';
import { IdentificationResult } from '../types';
import { cn } from '../utils';

interface ResultCardProps {
  result: IdentificationResult;
  onViewDetails: (name: string) => void;
  isPrimary?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onViewDetails, isPrimary = true }) => {
  const confidencePercent = Math.round(result.confidence * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-card rounded-3xl overflow-hidden transition-all duration-300",
        isPrimary ? "p-8" : "p-6 border-nature-200"
      )}
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className={cn("font-serif font-bold text-nature-950", isPrimary ? "text-3xl" : "text-xl")}>
              {result.commonName}
            </h2>
            <span className="px-3 py-1 bg-nature-200 text-nature-700 text-xs font-bold rounded-full uppercase tracking-wider">
              {confidencePercent}% Match
            </span>
          </div>
          <p className="text-nature-600 italic font-serif text-lg mb-4">
            {result.scientificName}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="mt-1 p-2 bg-nature-100 rounded-lg">
                <Shield className="w-4 h-4 text-nature-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-nature-400 uppercase tracking-tighter">Conservation</p>
                <p className="text-sm text-nature-800">{result.conservationStatus}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 p-2 bg-nature-100 rounded-lg">
                <MapPin className="w-4 h-4 text-nature-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-nature-400 uppercase tracking-tighter">Habitat</p>
                <p className="text-sm text-nature-800">{result.habitat}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 p-2 bg-nature-100 rounded-lg">
                <Utensils className="w-4 h-4 text-nature-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-nature-400 uppercase tracking-tighter">Diet</p>
                <p className="text-sm text-nature-800">{result.diet}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 p-2 bg-nature-100 rounded-lg">
                <Info className="w-4 h-4 text-nature-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-nature-400 uppercase tracking-tighter">Taxonomy</p>
                <p className="text-sm text-nature-800">{result.classification.family} • {result.classification.genus}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-nature-700 leading-relaxed">
              {result.description}
            </p>
            
            {result.funFacts.length > 0 && (
              <div className="bg-nature-50 p-4 rounded-2xl border border-nature-200">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-nature-500" />
                  <h4 className="text-sm font-bold text-nature-800 uppercase tracking-wider">Did you know?</h4>
                </div>
                <ul className="space-y-2">
                  {result.funFacts.map((fact, i) => (
                    <li key={i} className="text-sm text-nature-700 flex items-start gap-2">
                      <span className="text-nature-400 mt-1.5 w-1 h-1 rounded-full bg-current flex-shrink-0" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {isPrimary && (
          <button 
            onClick={() => onViewDetails(result.commonName)}
            className="mt-6 md:mt-0 flex items-center justify-center gap-2 px-6 py-4 bg-nature-800 text-white rounded-2xl font-medium hover:bg-nature-900 transition-colors group"
          >
            Full Encyclopedia
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        )}
      </div>
      
      {/* Confidence Bar */}
      <div className="mt-8 h-1 w-full bg-nature-200 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${confidencePercent}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-nature-600"
        />
      </div>
    </motion.div>
  );
};
