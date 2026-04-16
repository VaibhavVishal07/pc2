'use client';

import { useCallback, useState } from 'react';

interface UploadBoxProps {
  title: string;
  onImageUpload: (dataUrl: string) => void;
  preview: string | null;
}

export default function UploadBox({ title, onImageUpload, preview }: UploadBoxProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageUpload(result);
    };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFile(file);
      }
    };
    input.click();
  }, [handleFile]);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-[JetBrains_Mono,monospace] uppercase tracking-wider text-neutral-500">
        {title}
      </h3>
      
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative aspect-[4/3] cursor-pointer rounded-lg border-2 border-dashed
          transition-all duration-200 overflow-hidden
          ${isDragging 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50'
          }
        `}
      >
        {preview ? (
          <img 
            src={preview} 
            alt={title}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <svg 
              className="w-12 h-12 text-neutral-400"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <div className="text-sm text-neutral-600">
              <span className="font-medium text-neutral-900">Click to upload</span>
              {' '}or drag and drop
            </div>
            <div className="text-xs text-neutral-500">PNG, JPG, WebP</div>
          </div>
        )}
      </div>
    </div>
  );
}
