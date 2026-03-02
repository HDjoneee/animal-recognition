import React from 'react';
import { format } from 'date-fns';
import { Trash2, Star, ChevronRight } from 'lucide-react';
import { AnimalIdentification } from '../types';
import { cn } from '../utils';

interface HistoryItemProps {
  item: AnimalIdentification;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ item, onClick, onDelete, onToggleFavorite }) => {
  const primaryResult = item.results[0];

  return (
    <div 
      onClick={onClick}
      className="group flex items-center gap-4 p-4 bg-white rounded-2xl border border-nature-200 hover:border-nature-400 transition-all cursor-pointer shadow-sm hover:shadow-md"
    >
      <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-nature-100">
        <img 
          src={item.imageUrl} 
          alt={primaryResult?.commonName} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-serif font-bold text-nature-900 truncate">
            {primaryResult?.commonName || "Unknown Animal"}
          </h4>
          {item.isFavorite && <Star className="w-3 h-3 fill-nature-500 text-nature-500" />}
        </div>
        <p className="text-xs text-nature-500 mt-0.5">
          {format(item.timestamp, 'MMM d, yyyy • HH:mm')}
        </p>
        <div className="flex gap-1 mt-2">
          {item.results.slice(0, 2).map((r, i) => (
            <span key={i} className="px-2 py-0.5 bg-nature-100 text-nature-600 text-[10px] rounded-full font-medium">
              {r.commonName}
            </span>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={onToggleFavorite}
          className={cn(
            "p-2 rounded-full transition-colors",
            item.isFavorite ? "text-nature-500" : "text-nature-300 hover:text-nature-500"
          )}
        >
          <Star className={cn("w-4 h-4", item.isFavorite && "fill-current")} />
        </button>
        <button 
          onClick={onDelete}
          className="p-2 text-nature-300 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <div className="p-2 text-nature-300">
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
