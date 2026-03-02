import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  History, 
  Star, 
  LayoutGrid, 
  List, 
  Loader2, 
  ArrowLeft,
  Sparkles,
  Leaf,
  Info,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { ImageUploader } from './components/ImageUploader';
import { ResultCard } from './components/ResultCard';
import { HistoryItem } from './components/HistoryItem';
import { EncyclopediaView } from './components/EncyclopediaView';
import { identifyAnimal, getDetailedInfo } from './services/gemini';
import { AnimalIdentification, IdentificationResult } from './types';
import { cn } from './utils';

const STORAGE_KEY = 'animalia_history_v1';

export default function App() {
  const [history, setHistory] = useState<AnimalIdentification[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [encyclopedia, setEncyclopedia] = useState<{ name: string; content: string } | null>(null);
  const [view, setView] = useState<'home' | 'history' | 'favorites'>('home');
  const [searchQuery, setSearchQuery] = useState('');

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleImagesSelected = async (base64Images: string[]) => {
    setLoading(true);
    setCurrentId(null);
    
    try {
      const newIdentifications: AnimalIdentification[] = [];
      
      for (const base64 of base64Images) {
        const results = await identifyAnimal(base64);
        if (results.length > 0) {
          const id = Math.random().toString(36).substring(7);
          const identification: AnimalIdentification = {
            id,
            imageUrl: base64,
            timestamp: Date.now(),
            results,
            isFavorite: false,
          };
          newIdentifications.push(identification);
        }
      }

      if (newIdentifications.length > 0) {
        setHistory(prev => [...newIdentifications, ...prev]);
        setCurrentId(newIdentifications[0].id);
        setView('home');
      }
    } catch (error) {
      console.error("Identification failed", error);
      alert("Failed to identify animal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
  };

  const deleteHistoryItem = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (confirm("Delete this identification?")) {
      setHistory(prev => prev.filter(item => item.id !== id));
      if (currentId === id) setCurrentId(null);
    }
  };

  const handleViewDetails = async (name: string) => {
    setLoading(true);
    try {
      const content = await getDetailedInfo(name);
      setEncyclopedia({ name, content });
    } catch (error) {
      console.error("Failed to fetch encyclopedia info", error);
      alert("Could not load encyclopedia details.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdentification = history.find(h => h.id === currentId);
  
  const filteredHistory = history.filter(item => {
    const matchesSearch = item.results[0]?.commonName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesView = view === 'favorites' ? item.isFavorite : true;
    return matchesSearch && matchesView;
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-nature-100/80 backdrop-blur-md border-b border-nature-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => { setView('home'); setCurrentId(null); }}
          >
            <div className="w-10 h-10 bg-nature-800 rounded-xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
              <Leaf className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-nature-950 tracking-tight">Animalia ID</h1>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <button 
              onClick={() => setView('home')}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                view === 'home' ? "bg-nature-800 text-white" : "text-nature-600 hover:bg-nature-200"
              )}
            >
              Identify
            </button>
            <button 
              onClick={() => setView('history')}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                view === 'history' ? "bg-nature-800 text-white" : "text-nature-600 hover:bg-nature-200"
              )}
            >
              History
            </button>
            <button 
              onClick={() => setView('favorites')}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all",
                view === 'favorites' ? "bg-nature-800 text-white" : "text-nature-600 hover:bg-nature-200"
              )}
            >
              Favorites
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nature-400" />
              <input 
                type="text" 
                placeholder="Search history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-nature-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-nature-400 w-48 lg:w-64 transition-all"
              />
            </div>
            <div className="w-10 h-10 rounded-full bg-nature-200 border border-nature-300 flex items-center justify-center text-nature-600 font-bold">
              {history.length}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view === 'home' && !currentId && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center max-w-2xl mx-auto space-y-4">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-nature-950">Discover the Wild</h2>
                <p className="text-lg text-nature-600 leading-relaxed">
                  Upload a photo to identify any animal instantly. Get detailed encyclopedia info, conservation status, and fascinating facts.
                </p>
              </div>

              <ImageUploader onImagesSelected={handleImagesSelected} loading={loading} />

              {history.length > 0 && (
                <div className="pt-12">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-serif font-bold text-nature-900">Recent Discoveries</h3>
                    <button 
                      onClick={() => setView('history')}
                      className="text-nature-600 text-sm font-medium hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {history.slice(0, 3).map(item => (
                      <HistoryItem 
                        key={item.id} 
                        item={item} 
                        onClick={() => setCurrentId(item.id)}
                        onDelete={(e) => deleteHistoryItem(item.id, e)}
                        onToggleFavorite={(e) => toggleFavorite(item.id, e)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {view === 'home' && currentId && currentIdentification && (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <button 
                onClick={() => setCurrentId(null)}
                className="flex items-center gap-2 text-nature-600 hover:text-nature-900 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Identification
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-6">
                  <div className="aspect-square rounded-[40px] overflow-hidden shadow-xl border-8 border-white">
                    <img 
                      src={currentIdentification.imageUrl} 
                      alt="Identified animal" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between p-6 glass-card rounded-3xl">
                    <div>
                      <p className="text-xs font-bold text-nature-400 uppercase tracking-widest mb-1">Discovery Date</p>
                      <p className="text-nature-800 font-medium">
                        {format(currentIdentification.timestamp, 'MMMM d, yyyy • HH:mm')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => toggleFavorite(currentIdentification.id)}
                        className={cn(
                          "p-3 rounded-2xl transition-all",
                          currentIdentification.isFavorite ? "bg-nature-800 text-white" : "bg-nature-100 text-nature-400 hover:bg-nature-200"
                        )}
                      >
                        <Star className={cn("w-5 h-5", currentIdentification.isFavorite && "fill-current")} />
                      </button>
                      <button 
                        onClick={() => deleteHistoryItem(currentIdentification.id)}
                        className="p-3 bg-nature-100 text-nature-400 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-nature-500" />
                    <span className="text-sm font-bold text-nature-500 uppercase tracking-[0.2em]">Identification Results</span>
                  </div>
                  
                  {currentIdentification.results.map((result, idx) => (
                    <ResultCard 
                      key={idx} 
                      result={result} 
                      isPrimary={idx === 0}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                  
                  {currentIdentification.results.length > 1 && (
                    <div className="p-6 bg-nature-200/50 rounded-3xl border border-nature-300">
                      <div className="flex items-center gap-3 mb-4">
                        <Info className="w-5 h-5 text-nature-600" />
                        <h4 className="font-serif font-bold text-nature-900">Similar Species Comparison</h4>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead>
                            <tr className="border-b border-nature-300">
                              <th className="pb-2 font-bold text-nature-500 uppercase tracking-tighter">Feature</th>
                              {currentIdentification.results.map((r, i) => (
                                <th key={i} className="pb-2 font-bold text-nature-800">{r.commonName}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-nature-200">
                            <tr>
                              <td className="py-3 font-medium text-nature-500">Confidence</td>
                              {currentIdentification.results.map((r, i) => (
                                <td key={i} className="py-3">{Math.round(r.confidence * 100)}%</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="py-3 font-medium text-nature-500">Habitat</td>
                              {currentIdentification.results.map((r, i) => (
                                <td key={i} className="py-3">{r.habitat}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="py-3 font-medium text-nature-500">Diet</td>
                              {currentIdentification.results.map((r, i) => (
                                <td key={i} className="py-3">{r.diet}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {(view === 'history' || view === 'favorites') && (
            <motion.div 
              key="history-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-serif font-bold text-nature-950">
                    {view === 'favorites' ? 'Your Favorites' : 'Discovery History'}
                  </h2>
                  <p className="text-nature-600 mt-1">
                    {filteredHistory.length} {filteredHistory.length === 1 ? 'item' : 'items'} found
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="relative sm:hidden w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nature-400" />
                    <input 
                      type="text" 
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-white border border-nature-200 rounded-full text-sm"
                    />
                  </div>
                </div>
              </div>

              {filteredHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredHistory.map(item => (
                    <HistoryItem 
                      key={item.id} 
                      item={item} 
                      onClick={() => { setView('home'); setCurrentId(item.id); }}
                      onDelete={(e) => deleteHistoryItem(item.id, e)}
                      onToggleFavorite={(e) => toggleFavorite(item.id, e)}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center space-y-4">
                  <div className="w-20 h-20 bg-nature-200 rounded-full flex items-center justify-center mx-auto text-nature-400">
                    <History className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-nature-900">No discoveries found</h3>
                  <p className="text-nature-600 max-w-xs mx-auto">
                    {searchQuery ? "Try a different search term." : "Start identifying animals to build your collection."}
                  </p>
                  <button 
                    onClick={() => setView('home')}
                    className="px-6 py-2 bg-nature-800 text-white rounded-full font-medium"
                  >
                    Identify Now
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-nature-200/50 border-t border-nature-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="w-5 h-5 text-nature-600" />
            <span className="font-serif font-bold text-nature-900">Animalia ID</span>
          </div>
          <p className="text-sm text-nature-500">
            Powered by Gemini AI • Conservation through Knowledge
          </p>
        </div>
      </footer>

      {/* Global Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-nature-950/20 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="bg-white p-8 rounded-[32px] shadow-2xl flex flex-col items-center space-y-4">
              <div className="relative">
                <Loader2 className="w-12 h-12 text-nature-800 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-nature-800" />
                </div>
              </div>
              <div className="text-center">
                <p className="font-serif font-bold text-nature-900 text-lg">Analyzing Wildlife...</p>
                <p className="text-nature-500 text-sm">Our AI is identifying species and gathering facts</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Encyclopedia Modal */}
      <AnimatePresence>
        {encyclopedia && (
          <EncyclopediaView 
            animalName={encyclopedia.name}
            content={encyclopedia.content}
            onClose={() => setEncyclopedia(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
