import React, { useRef } from 'react';
import { Upload, Camera, Image as ImageIcon } from 'lucide-react';
import { cn, fileToBase64 } from '../utils';

interface ImageUploaderProps {
  onImagesSelected: (base64Images: string[]) => void;
  loading?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImagesSelected, loading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const base64Promises = Array.from(files).map(file => fileToBase64(file));
    const base64Images = await Promise.all(base64Promises);
    onImagesSelected(base64Images);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        className={cn(
          "relative group cursor-pointer border-2 border-dashed border-nature-300 rounded-3xl p-12 transition-all duration-300 hover:border-nature-500 hover:bg-nature-200/50",
          loading && "opacity-50 pointer-events-none"
        )}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
          multiple
        />
        
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="w-16 h-16 bg-nature-200 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <Upload className="w-8 h-8 text-nature-600" />
          </div>
          <div>
            <h3 className="text-xl font-serif font-semibold text-nature-900">Identify Animals</h3>
            <p className="text-nature-600 mt-1">Upload photos or drag and drop</p>
          </div>
          <div className="flex items-center gap-4 pt-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm text-sm font-medium text-nature-700">
              <Camera className="w-4 h-4" />
              <span>Camera</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm text-sm font-medium text-nature-700">
              <ImageIcon className="w-4 h-4" />
              <span>Gallery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
