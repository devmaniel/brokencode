import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useThemeState } from '../hooks/useTheme';

interface CircleImageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CircleImageModal: React.FC<CircleImageModalProps> = ({ isOpen, onClose }) => {
  const { theme } = useThemeState();
  
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed z-50 pointer-events-none">
      <div className="fixed bottom-10 left-10 w-[150px] h-[150px] max-w-[150px] max-h-[150px] rounded-full  shadow-lg pointer-events-auto">
        <button 
          onClick={onClose}
          className="absolute  right-0  bg-red-500 text-white hover:bg-red-600 rounded-full p-2 transition-all duration-200 z-20"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        <img 
          src={theme === 'light' ? '/black_circle_360x360.png' : '/white_circle_360x360.png'} 
          alt="Circle" 
          className="w-full h-full object-contain"
        />
      </div>
    </div>
  );
};

export default CircleImageModal;